# Beds24 API V2 — Notes & Gotchas

## Authentication

### Invite Code (first time)
```bash
curl -X GET "https://beds24.com/api/v2/authentication/setup" \
  -H "code: <invite_code>"
# Returns: token (24h), refreshToken (longer lived), expiresIn
```

### Refresh Token (subsequent calls)
```bash
curl -X POST "https://beds24.com/api/v2/authentication/token" \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "<refresh_token>"}'
# Returns: new token + new refreshToken (rotates on use — save it!)
```

> ⚠️ Refresh tokens rotate on each use. Always save the new `refreshToken` from the response.
> ⚠️ Always write the token to a file before using in curl — shell variable interpolation breaks tokens containing `/` and `+`.

```bash
# CORRECT — use single quotes or a file
curl -H 'token: abc/def+ghi=' ...

# WRONG — double quotes cause issues with special chars
curl -H "token: $TOKEN" ...
```

---

## Properties & Rooms

### Get property with rooms
```bash
GET /properties?includeAllRooms=true
# Note: /properties/rooms returns 500 ("Coming soon")
# Note: includeTexts=true returns empty {} — descriptions are NOT here
```

### Update room name / sellPriority
```bash
POST /properties
[{
  "id": <propertyId>,
  "roomTypes": [
    {"id": <roomId>, "name": "New Name"},
    {"id": <roomId>, "sellPriority": 0}   # 0 = hide from booking engine
  ]
}]
```

> ⚠️ `sellPriority: null` hides the room from the booking engine (maps to "Hide" in the portal UI).
> ⚠️ Negative values are rejected ("Must not be negative").

---

## Descriptions / Texts

### ❌ Wrong place — `/properties` texts field
The `texts` field on `/properties` and `/properties/roomTypes` exists in the API but does **not** store Airbnb listing descriptions. Writing to it returns `success: true` but the data is silently ignored or stored somewhere inaccessible.

### ✅ Correct place — `/channels/settings`
Airbnb listing names and descriptions are stored under channel settings:

```bash
# Read
GET /channels/settings?channel=airbnb&propertyId=<id>
# Returns roomTypes[].texts[] with language, name, description

# Write
POST /channels/settings
[{
  "channel": "airbnb",
  "properties": [{
    "id": <propertyId>,
    "roomTypes": [{
      "id": <roomId>,
      "texts": [
        {
          "language": "en",
          "name": "Listing name (max 50 chars!)",
          "description": "Full listing description..."
        },
        {
          "language": "fr",
          "name": "Nom de l'annonce",
          "description": "Description en français..."
        }
      ]
    }]
  }]
}]
```

> ⚠️ Airbnb enforces a **50 character max** on listing names.
> ⚠️ After updating via API, you still need to click **"Update"** in the Beds24 portal under Settings → Channel Manager → Airbnb → Mapping to push changes to Airbnb.
> ⚠️ Sync type must be set to **"Everything"** (not "Prices and Availability") for content/descriptions to be pushed to Airbnb.

---

## Airbnb Channel

### Trigger sync — NOT available via API
The "Update" button in Settings → Channel Manager → Airbnb → Mapping **cannot be triggered via API**. Must be done manually in the portal.

### Get Airbnb listing IDs
```bash
GET /channels/settings?channel=airbnb&propertyId=<id>
# roomTypes[].airbnbListingId
```

### Get connected Airbnb users
```bash
GET /channels/airbnb/users
```

---

## Inventory / Prices

### Daily prices — use calendar endpoint
```bash
GET /inventory/rooms/calendar?roomId=<id>&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
POST /inventory/rooms/calendar   # modify per-day values
# Note: GET /inventory/prices returns 500
# Note: GET /inventory returns 500
```

### Check PriceLabs connection
```bash
GET /accounts?includeUsage=true
# Returns channelLinks: { pricelabs: 3, airbnb: 2, booking: 1 }
```

---

## Account Info
- **Property ID:** 314608
- **Airbnb User ID:** 748275667
- **Room IDs:** 655031 (virtual/Booking.com), 655036 (Bedroom 1), 655334 (Bedroom 2)
