import os
import jwt
from dataclasses import dataclass
from fastapi import HTTPException, Request

# 1. Use the Frontend API URL from your screenshot
CLERK_ISSUER_URL = os.environ.get(
    "CLERK_ISSUER_URL", 
    "https://trusting-airedale-68.clerk.accounts.dev" # Paste your Frontend API URL here
)
JWKS_URL = f"{CLERK_ISSUER_URL.rstrip('/')}/.well-known/jwks.json"

# Fast, cached JWKS client (verifies signature locally)
jwks_client = jwt.PyJWKClient(JWKS_URL)

@dataclass
class ClerkUser:
    id: str
    display_name: str | None = None
    email: str | None = None

def get_bearer_token(request: Request) -> str:
    auth_header = request.headers.get("authorization")
    if not auth_header:
        raise HTTPException(status_code=401, detail="Missing authorization header")

    parts = auth_header.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=401, detail="Invalid Authorization header format")

    return parts[1]


def require_clerk_user(request: Request) -> ClerkUser:
    token = get_bearer_token(request)

    try:
        # Match the JWT key id (kid) with Clerk's public keys
        signing_key = jwks_client.get_signing_key_from_jwt(token)
        
        # Decode & verify JWT locally
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            issuer=CLERK_ISSUER_URL.rstrip('/'),
            options={"verify_aud": False},
            leeway=10
        )

        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Token payload missing user_id (sub)")

        display_name = payload.get("name") or payload.get("full_name") or payload.get("first_name") or payload.get("email")
        email = payload.get("email")

        return ClerkUser(id=user_id, display_name=display_name, email=email)

    except jwt.PyJWTError as e:
        print(f"Clerk Auth Error: {str(e)}")
        raise HTTPException(status_code=401, detail=f"Invalid Clerk session: {str(e)}")