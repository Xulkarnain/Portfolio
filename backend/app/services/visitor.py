
import hashlib
import hmac
import re

from urllib.parse import urlsplit, urlunsplit

from app.core.config import settings
from app.repositories.visitor import VisitorRepository


class VisitorService:
    def __init__(self, repository: VisitorRepository):
        self.repository = repository

    @staticmethod
    def hash_ip(ip_address: str | None) -> str | None:
        if not ip_address:
            return None

        secret = settings.jwt_secret_key.encode("utf-8")

        return hmac.new(
            secret,
            ip_address.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    @staticmethod
    def detect_device(user_agent: str) -> str:
        ua = user_agent.lower()

        if re.search(r"ipad|tablet", ua):
            return "tablet"

        if re.search(r"mobile|android|iphone|ipod", ua):
            return "mobile"

        return "desktop"

    @staticmethod
    def detect_browser(user_agent: str) -> str:
        ua = user_agent.lower()

        if "edg/" in ua:
            return "Edge"
        if "opr/" in ua or "opera" in ua:
            return "Opera"
        if "chrome/" in ua and "chromium" not in ua:
            return "Chrome"
        if "firefox/" in ua:
            return "Firefox"
        if "safari/" in ua:
            return "Safari"

        return "Other"

    @staticmethod
    def detect_os(user_agent: str) -> str:
        ua = user_agent.lower()

        if "windows" in ua:
            return "Windows"
        if "android" in ua:
            return "Android"
        if "iphone" in ua or "ipad" in ua or "ios" in ua:
            return "iOS"
        if "mac os" in ua or "macintosh" in ua:
            return "macOS"
        if "linux" in ua:
            return "Linux"

        return "Other"

    @staticmethod
    def sanitize_referrer(referrer: str | None) -> str | None:
        if not referrer:
            return None

        try:
            parsed = urlsplit(referrer)

            if parsed.scheme not in ("http", "https") or not parsed.netloc:
                return None

            # Exclude query parameters and fragments.
            return urlunsplit((
                parsed.scheme,
                parsed.netloc,
                parsed.path,
                "",
                "",
            ))[:500]

        except ValueError:
            return None

    def track_page_view(
        self,
        requested_path: str,
        ip_address: str | None,
        user_agent: str | None,
        referrer: str | None,
    ):
        user_agent = (user_agent or "")[:2000]

        visitor_data = {
            "ip_hash": self.hash_ip(ip_address),
            "user_agent": user_agent or None,
            "device_type": self.detect_device(user_agent),
            "browser": self.detect_browser(user_agent),
            "operating_system": self.detect_os(user_agent),
            "referrer": self.sanitize_referrer(referrer),
            "requested_path": requested_path,
        }

        return self.repository.create_visitor_log(visitor_data)
