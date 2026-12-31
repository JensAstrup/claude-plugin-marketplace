/**
 * Sample TypeScript tests showing the required structure.
 */

import { clamp, formatName, ShoppingCart } from 'example';

/**
 * Testing a single function
 */ 
describe('formatName', () => {
  it('throws when firstName is empty', () => {
    expect(() => formatName('', 'Lovelace')).toThrow('firstName is required');
  });

  it('returns firstName when lastName is null', () => {
    expect(formatName('Ada', null)).toBe('Ada');
  });

  it('returns the full name when both names are present', () => {
    expect(formatName('Ada', 'Lovelace')).toBe('Ada Lovelace');
  });
});

describe('clamp', () => {
  it('returns min when value is below min', () => {
    expect(clamp(1, 5, 10)).toBe(5);
  });

  it('returns max when value is above max', () => {
    expect(clamp(12, 5, 10)).toBe(10);
  });

  it('returns value when it is within range', () => {
    expect(clamp(7, 5, 10)).toBe(7);
  });
});

/**
 * Testing a class
 */ 
describe('ShoppingCart', () => {
  describe('addItem', () => {
    it('throws when item is empty', () => {
      const cart = new ShoppingCart();

      expect(() => cart.addItem('')).toThrow('item is required');
    });

    it('adds the item when it is present', () => {
      const cart = new ShoppingCart();

      cart.addItem('notebook');

      expect(cart.itemCount()).toBe(1);
    });
  });

  describe('itemCount', () => {
    it('returns 0 when the cart is empty', () => {
      const cart = new ShoppingCart();

      expect(cart.itemCount()).toBe(0);
    });

    it('returns the number of items after items are added', () => {
      const cart = new ShoppingCart();
      cart.addItem('notebook');
      cart.addItem('pen');

      expect(cart.itemCount()).toBe(2);
    });
  });
});
