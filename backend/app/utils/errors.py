class DataUnavailable(Exception):
    """Raised when a dataset/credential/boundary is unavailable. Becomes an HTTP error with a helpful message."""

    def __init__(self, message: str, status: int = 503, hint: str = ""):
        super().__init__(message)
        self.message, self.status, self.hint = message, status, hint
