"""Sample Python tests showing the required structure."""

import pytest

from example import ShoppingCart, clamp, format_name


class FormatNameTestCase:
    """Tests for the format_name function."""
    def test_raises_when_first_name_is_empty(self):
        with pytest.raises(ValueError, match='first_name is required'):
            format_name('', 'Lovelace')

    def test_returns_first_name_when_last_name_is_none(self):
        assert format_name('Ada', None) == 'Ada'

    def test_returns_full_name_when_both_names_are_present(self):
        assert format_name('Ada', 'Lovelace') == 'Ada Lovelace'


class ClampTestCase:
    """Tests for the clamp function."""
    def test_returns_minimum_when_value_is_below_minimum(self):
        assert clamp(1, 5, 10) == 5

    def test_returns_maximum_when_value_is_above_maximum(self):
        assert clamp(12, 5, 10) == 10

    def test_returns_value_when_it_is_within_range(self):
        assert clamp(7, 5, 10) == 7


class ShoppingCartTestCase:
    """Tests for the ShoppingCart class."""
    def test_add_item__raises_when_item_is_empty(self):
        cart = ShoppingCart()

        with pytest.raises(ValueError, match='item is required'):
            cart.add_item('')

    def test_add_item__adds_the_item_when_it_is_present(self):
        cart = ShoppingCart()

        cart.add_item('notebook')

        assert cart.item_count() == 1

    def test_item_count__returns_zero_when_the_cart_is_empty(self):
        cart = ShoppingCart()

        assert cart.item_count() == 0

    def test_item_count__returns_the_number_of_items_after_items_are_added(self):
        cart = ShoppingCart()
        cart.add_item('notebook')
        cart.add_item('pen')

        assert cart.item_count() == 2
