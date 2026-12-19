from collections import OrderedDict
import json
import logging
import threading
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request as UrlRequest, urlopen

from core.config import settings

logger = logging.getLogger(__name__)
LOCATION_CACHE = OrderedDict()
LOCATION_CACHE_LOCK = threading.Lock()
LOCATION_LAST_REQUEST_AT = 0.0
LOCATION_CACHE_LIMIT = 200


class LocationLookupError(RuntimeError):
    pass


def reverse_geocode_location(latitude: float, longitude: float):
    global LOCATION_LAST_REQUEST_AT

    cache_key = (round(latitude, 3), round(longitude, 3))
    with LOCATION_CACHE_LOCK:
        cached_location = LOCATION_CACHE.get(cache_key)
        if cached_location:
            LOCATION_CACHE.move_to_end(cache_key)
            return cached_location

        delay = 1 - (time.monotonic() - LOCATION_LAST_REQUEST_AT)
        if delay > 0:
            time.sleep(delay)
        LOCATION_LAST_REQUEST_AT = time.monotonic()

        query = urlencode(
            {
                "format": "jsonv2",
                "lat": f"{latitude:.6f}",
                "lon": f"{longitude:.6f}",
                "zoom": 10,
                "addressdetails": 1,
            }
        )
        request = UrlRequest(
            f"https://nominatim.openstreetmap.org/reverse?{query}",
            headers={
                "Accept": "application/json",
                "User-Agent": settings.LOCATION_LOOKUP_USER_AGENT,
            },
        )

        try:
            with urlopen(request, timeout=settings.LOCATION_LOOKUP_TIMEOUT_SECONDS) as response:
                result = json.load(response)
        except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as error:
            logger.warning("Location lookup failed: %s", error)
            raise LocationLookupError("Location lookup is temporarily unavailable") from error

        address = result.get("address") or {}
        location = {
            "city": address.get("city") or address.get("town") or address.get("village") or address.get("municipality") or address.get("county"),
            "region": address.get("state") or address.get("state_district"),
            "country": address.get("country"),
        }
        LOCATION_CACHE[cache_key] = location
        if len(LOCATION_CACHE) > LOCATION_CACHE_LIMIT:
            LOCATION_CACHE.popitem(last=False)
        return location
