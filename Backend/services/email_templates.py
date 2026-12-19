from datetime import datetime, timezone
from email.message import EmailMessage
from email.utils import formataddr, formatdate
from html import escape
import logging
from zoneinfo import ZoneInfo

logger = logging.getLogger(__name__)
IST_TIMEZONE = ZoneInfo("Asia/Kolkata")


def clean_email_header(value):
    return " ".join(str(value or "").splitlines()).strip()


def as_html(value):
    return escape(str(value or "")).replace("\n", "<br>")


def format_ist_datetime(value):
    try:
        received_at = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        if received_at.tzinfo is None:
            received_at = received_at.replace(tzinfo=timezone.utc)
        return received_at.astimezone(IST_TIMEZONE).strftime("%d %b %Y, %I:%M %p IST")
    except (TypeError, ValueError):
        logger.warning("Could not format contact timestamp as IST: %s", value)
        return "Not available"


def get_visitor_context(payload):
    visitor_context = payload.get("visitor_context") or {}
    location = visitor_context.get("location") or {}
    timezone_name = clean_email_header(visitor_context.get("timezone"))
    locale = clean_email_header(visitor_context.get("locale"))

    try:
        latitude = float(location["latitude"])
        longitude = float(location["longitude"])
    except (KeyError, TypeError, ValueError):
        latitude = longitude = None

    location_label = ""
    location_url = ""
    if latitude is not None and longitude is not None:
        place_parts = []
        for value in (location.get("city"), location.get("region"), location.get("country")):
            cleaned_value = clean_email_header(value)
            if cleaned_value and cleaned_value not in place_parts:
                place_parts.append(cleaned_value)

        location_label = ", ".join(place_parts) or f"{latitude:.5f}, {longitude:.5f}"
        accuracy = location.get("accuracy_meters")
        if accuracy is not None:
            location_label += f" (accuracy: +/- {round(float(accuracy))} m)"
        location_url = f"https://www.google.com/maps?q={latitude:.6f},{longitude:.6f}"

    return timezone_name, locale, location_label, location_url


def email_detail_row(label, value, link=""):
    displayed_value = as_html(value)
    if link:
        displayed_value = f'<a href="{as_html(link)}" style="color:#007c91;text-decoration:none;">{displayed_value}</a>'
    return f"""\
                  <tr>
                    <td class="contact-label" style="padding:0 20px 16px 0;width:128px;font-size:12px;font-weight:700;letter-spacing:0.9px;color:#52616b;vertical-align:top;">{as_html(label)}</td>
                    <td class="contact-value" style="padding:0 0 16px;font-size:15px;line-height:1.45;color:#17212b;">{displayed_value}</td>
                  </tr>"""


def build_contact_email(
    message_id: int,
    payload: dict,
    created_at: str,
    sender_name: str,
    sender_email_address: str,
    recipient: str,
):
    name = clean_email_header(payload.get("name")) or "Unknown visitor"
    sender_email = clean_email_header(payload.get("email"))
    phone = clean_email_header(payload.get("phone")) or "Not provided"
    message_body = str(payload.get("message") or "").strip()
    received_at = format_ist_datetime(created_at)
    visitor_timezone, visitor_locale, visitor_location, visitor_location_url = get_visitor_context(payload)

    visitor_context_text = []
    visitor_context_html = ""
    if visitor_timezone or visitor_locale or visitor_location:
        if visitor_timezone:
            visitor_context_text.append(f"Visitor timezone: {visitor_timezone}")
        if visitor_locale:
            visitor_context_text.append(f"Browser locale: {visitor_locale}")
        if visitor_location:
            visitor_context_text.append(f"Detected location: {visitor_location}")

        visitor_rows = ""
        if visitor_timezone:
            visitor_rows += email_detail_row("TIMEZONE", visitor_timezone)
        if visitor_locale:
            visitor_rows += email_detail_row("BROWSER LOCALE", visitor_locale)
        if visitor_location:
            visitor_rows += email_detail_row("DETECTED LOCATION", visitor_location, visitor_location_url)

        visitor_context_html = f"""\
                <div style="height:1px;margin:28px 0;background:#dbe3e8;"></div>
                <p style="margin:0 0 16px;font-size:12px;font-weight:700;letter-spacing:1px;color:#52616b;">VISITOR CONTEXT</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
{visitor_rows}
                </table>"""

    email = EmailMessage()
    email["Subject"] = f"Portfolio enquiry from {name}"
    email["From"] = formataddr((sender_name, sender_email_address))
    email["To"] = clean_email_header(recipient)
    email["Date"] = formatdate(localtime=True)
    if sender_email:
        email["Reply-To"] = sender_email

    email.set_content(
        "\n".join(
            [
                "NEW PORTFOLIO ENQUIRY",
                "",
                f"Name: {name}",
                f"Email: {sender_email or 'Not provided'}",
                f"Phone: {phone}",
                f"Received: {received_at}",
                f"Reference: #{message_id}",
                *(["", *visitor_context_text] if visitor_context_text else []),
                "",
                "Message:",
                message_body,
            ]
        )
    )
    email.add_alternative(
        f"""\
<!doctype html>
<html lang="en">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      @media screen and (max-width: 600px) {{
        .email-shell {{ padding: 12px !important; }}
        .email-card {{ width: 100% !important; }}
        .email-header, .email-body {{ padding: 24px 20px !important; }}
        .email-heading {{ font-size: 22px !important; }}
        .contact-label, .contact-value {{ display: block !important; width: 100% !important; }}
        .contact-label {{ padding: 0 0 5px !important; }}
        .contact-value {{ padding: 0 0 16px !important; }}
        .message-box {{ padding: 16px !important; }}
      }}
    </style>
  </head>
  <body style="margin:0;padding:0;background:#f3f6f8;color:#17212b;font-family:Arial,sans-serif;">
    <table class="email-shell" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;padding:24px;background:#f3f6f8;">
      <tr>
        <td align="center">
          <table class="email-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:640px;background:#ffffff;border:1px solid #dbe3e8;">
            <tr>
              <td class="email-header" style="padding:28px 32px;background:#102a43;color:#ffffff;">
                <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#80deea;">Portfolio contact form</p>
                <h1 class="email-heading" style="margin:0;font-size:26px;line-height:1.2;font-weight:700;">New enquiry from {as_html(name)}</h1>
              </td>
            </tr>
            <tr>
              <td class="email-body" style="padding:32px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
{email_detail_row("NAME", name)}
{email_detail_row("EMAIL", sender_email or "Not provided", f"mailto:{sender_email}" if sender_email else "")}
{email_detail_row("PHONE", phone)}
{email_detail_row("RECEIVED", f"{received_at} | Reference #{message_id}")}
                </table>
{visitor_context_html}
                <div style="height:1px;margin:28px 0;background:#dbe3e8;"></div>
                <p style="margin:0 0 10px;font-size:13px;font-weight:700;letter-spacing:1px;color:#52616b;">MESSAGE</p>
                <div class="message-box" style="padding:20px;background:#f3f6f8;border-left:3px solid #00a8b5;font-size:16px;line-height:1.65;color:#17212b;">{as_html(message_body)}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
""",
        subtype="html",
    )

    return email
