import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookingForm from '../src/components/Booking/BookingForm';

// Mock fetch globally
const originalFetch = global.fetch;

beforeEach(() => {
  global.fetch = jest.fn();
  // make window.Razorpay available later when test triggers it
  delete window.Razorpay;
});

afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

test('booking form creates order, opens Razorpay, and verifies payment', async () => {
  // mock create-order response
  const fakeOrder = { orderId: 'order_1', keyId: 'rzp_test_123', amount: 50000, bookingId: 'booking_123' };
  global.fetch.mockImplementation((url, opts) => {
    if (url.endsWith('/api/payments/create-order')) {
      return Promise.resolve({ ok: true, json: () => Promise.resolve(fakeOrder) });
    }
    if (url.endsWith('/api/payments/verify')) {
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, booking: { id: fakeOrder.bookingId, status: 'confirmed' } }) });
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
  });

  // Mock Razorpay constructor to capture options and call handler
  window.Razorpay = jest.fn().mockImplementation((opts) => {
    return {
      open: () => {
        // simulate a successful payment
        setTimeout(() => opts.handler({ razorpay_order_id: fakeOrder.orderId, razorpay_payment_id: 'pay_1', razorpay_signature: 'sig' }), 0);
      }
    };
  });

  const onBooking = jest.fn();
  const car = { id: 'car_1', name: 'Test Car', price: 500 };

  render(<BookingForm car={car} onBookingSubmit={onBooking} />);

  // fill required fields using placeholders / name attributes (labels are not programmatically associated)
  userEvent.type(screen.getByPlaceholderText('John Smith'), 'Alice');
  userEvent.type(screen.getByPlaceholderText('(555) 123-4567'), '1234567890');
  userEvent.type(screen.getByPlaceholderText('john@example.com'), 'a@a.com');

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const pickupInput = document.querySelector('input[name="pickupDate"]');
  const dropoffInput = document.querySelector('input[name="dropoffDate"]');
  fireEvent.change(pickupInput, { target: { value: today } });
  fireEvent.change(dropoffInput, { target: { value: tomorrow } });

  // set token so requests send Authorization header (not required by our mock but representative)
  localStorage.setItem('luxedrive_token', 'fake-token');

  // submit
  userEvent.click(screen.getByRole('button', { name: /Confirm Booking/i }));

  // wait for verify call to be made and handler to finish
  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/payments/create-order'), expect.any(Object)));
  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/payments/verify'), expect.any(Object)));

  // onBookingSubmit should have been called with booking info
  await waitFor(() => expect(onBooking).toHaveBeenCalled());
  const arg = onBooking.mock.calls[0][0];
  expect(arg.booking).toBeDefined();
  expect(arg.booking.status).toBe('confirmed');
});
