"""Stock rules: what may be bought and what an order does to stock."""

CATEGORIES_WITHOUT_BATTERY = {"phu-kien"}


def can_buy(stock: int, quantity: int) -> bool:
    """A device can only be bought when it is in stock and the wanted
    quantity does not exceed the stock. Sold-out devices can't be bought."""
    return stock > 0 and 0 < quantity <= stock


def battery_required(category: str) -> bool:
    """Laptops, phones and tablets need a battery percentage (0-100)."""
    return category not in CATEGORIES_WITHOUT_BATTERY


def valid_battery(category: str, battery: int | None) -> bool:
    if battery_required(category):
        return battery is not None and 0 <= battery <= 100
    return battery is None
