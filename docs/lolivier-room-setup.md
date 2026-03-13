# L'Olivier — Beds24 Room Architecture

## Property Overview

Apartment with **2 bedrooms**, each rentable independently. Also available as a whole unit.

**Beds24 Property ID:** (check via `/properties` API)

---

## Room Structure

| Room ID | Name | Type | Qty |
|---------|------|------|-----|
| 655031 | Virtual Room (Booking.com) | Virtual / dependency | 2 |
| 655036 | Bedroom 1 | Real room | 1 |
| 655334 | Bedroom 2 | Real room | 1 |

---

## Virtual Room Config (`sumAllBookings`)

The virtual room (655031) is used to expose **qty: 2** on Booking.com while the two physical bedrooms (655036, 655334) hold the actual Airbnb bookings.

Key settings on room 655031:
```
sumAllBookings: true
dependentRoomId1: 655036
dependentRoomId2: 655334
assignBookingsTo: firstAvailableDependencyRoom
```

**How it works:**
- Booking.com sees 1 room with qty 2 (the virtual room)
- When a Booking.com reservation comes in, `sumAllBookings` counts existing bookings on the two dependent rooms and blocks dates on the virtual room accordingly
- When a guest books via Booking.com, the reservation is assigned to whichever dependent room is free first
- Airbnb listings are mapped directly to rooms 655036 and 655334, bypassing the virtual room entirely

**Verified working:** After a test booking on room 655036 (Feb 26–28), the virtual room showed those dates as blocked ✅, room 655334 remained available ✅

---

## Channel Mapping

### Airbnb
- Bedroom 1 (655036) → Airbnb listing A
- Bedroom 2 (655334) → Airbnb listing B
- **Can be managed via Beds24 API v2:** `POST /channels/airbnb` with `connectToExistingRoom`
- Airbnb availability is **independent** of the virtual room — Booking.com blocks do NOT affect Airbnb calendars

### Booking.com
- Virtual room (655031) → Booking.com listing (qty: 2)
- **Cannot be mapped via API** — must be done through Beds24 portal
- Path: Settings → Channel Manager → Booking.com → Room Mapping

---

## Known Issues

### Booking.com Location Verification Block
- Booking.com has **blocked all dates** on the property due to a pending location verification issue
- This affects **only Booking.com** availability
- Airbnb listings (rooms 655036, 655334) are **not affected** — they remain independently available
- Fix: resolve location verification in Booking.com extranet

---

## Future: Adding "Whole Apartment" Option

The existing virtual room setup makes this straightforward:
1. Create a new room in Beds24 for the whole apartment
2. Set it up with `sumAllBookings` referencing both bedrooms
3. Map it to a new Airbnb listing (whole apartment) or Booking.com unit type
4. The system will automatically block whole-apartment dates when either bedroom is booked, and vice versa

---

## API Access Notes

- **Beds24 API v2** base URL: `https://beds24.com/api/v2`
- **Auth:** Refresh token → access token (tokens rotate on each use — always save the new `refreshToken` from the response)
- **Get rooms:** `GET /properties?includeAllRooms=true` (note: `/properties/rooms` returns 500 — "coming soon")
- **Airbnb channel mapping:** `POST /channels/airbnb`
- **Booking.com mapping:** Portal only, no API support
