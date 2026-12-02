// Nicholas Kulju
import { useState, useEffect } from "react";

const POST = { method: 'POST', credentials: 'include' };
import { API_BASE } from '../config.js'

function CheckoutPage({ cart, onCartChange, onBack }) {
    const [order, setOrder] = useState(null);
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Helper for API requests
    async function apiRequest(path, options = {}) {
        const res = await fetch(`${API_BASE}/api${path}`, {
            ...options,
            credentials: "include",
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Request failed');
        }

        return data;
    }

    // Load user's orders
    async function loadOrders() {
        try {
            setError('');

            const data = await apiRequest('/orders');

            const userOrders = Array.isArray(data)
                ? data
                : data.orders || [];

            setOrders(userOrders);

            // Find an existing pending order
            const pendingOrder = userOrders.find(
                userOrder => userOrder.status === 'pending'
            );

            setOrder(pendingOrder || null);

        } catch (err) {
            setError(err.message);
        }
    }

    // Load orders when component first appears
    useEffect(() => {
        loadOrders();
    }, []);

    // Calculate estimated total
    const estimatedTotal = cart?.items?.reduce(
        (total, item) =>
            total + item.product.price * item.quantity,
        0
    ) || 0;

    const isEmpty = !cart?.items?.length;
    const isPending = order?.status === 'pending';

    // Remove an item
    async function handleRemove(productId) {
        try {
            setError('');

            const updatedCart = await apiRequest(
                `/cart/items/${productId}`,
                { method: 'DELETE' }
            );

            onCartChange(updatedCart);

        } catch (err) {
            setError(err.message);
        }
    }

    // Place an order
    async function handlePlaceOrder() {
        try {
            setError('');
            setSuccess('');

            const data = await apiRequest(
                '/orders/checkout',
                { method: 'POST' }
            );

            const newOrder = data.order || data;

            setOrder(newOrder);

            await loadOrders();

        } catch (err) {
            setError(err.message);
        }
    }

    // Pay for an order
    async function handlePay(orderToPay) {
        try {
            setError('');
            setSuccess('');

            const data = await apiRequest(
                `/orders/${orderToPay._id}/pay`,
                { method: 'POST' }
            );

            const paidOrder = data.order || data;

            setOrder(paidOrder);

            setSuccess('Payment successful! Your order has been placed.');

            // Refresh cart after successful payment
            const updatedCart = await apiRequest('/cart');
            onCartChange(updatedCart);

            // Refresh order history
            await loadOrders();

        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div className="checkout-page">

            <button type="button" onClick={onBack}>
                Back to Shop
            </button>

            <h1>Checkout</h1>

            {/* Status messages */}
            {error && ( <p className="error">{error}</p> )}
            {success && ( <p className="success">{success}</p> )}

            {/* Cart table */}
            <h2>Your Cart</h2>

            {isEmpty ? (
                <p>Your cart is empty.</p>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Subtotal</th>
                            {!isPending && <th>Action</th>}
                        </tr>
                    </thead>

                    <tbody>
                        {cart.items.map(item => (
                            <tr key={item.product._id}>
                                <td>{item.product.name}</td>
                                <td>{item.quantity}</td>
                                <td>
                                    ${Number(item.product.price).toFixed(2)}
                                </td>
                                <td>
                                    ${(item.product.price * item.quantity).toFixed(2)}
                                </td>

                                {!isPending && (
                                    <td>
                                        <button type="button" onClick={ () => handleRemove(item.product._id) }>
                                            Remove
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {/* Estimated total */}
            <h3>Estimated total: ${estimatedTotal.toFixed(2)}</h3>

            {/* Place order button */}
            {!isPending && !order && (
                <button type="button" className="btn btn-primary" onClick={handlePlaceOrder} disabled={isEmpty}>
                    Place order
                </button>
            )}

            {/* Pending order */}
            {isPending && (
                <div>
                    <h2>Order Pending</h2>

                    <p>
                        Order total: $
                        {Number(order.total).toFixed(2)}
                    </p>

                    <button type="button" className="btn btn-primary" onClick={() => handlePay(order)}>
                        Pay now (simulated)
                    </button>
                </div>
            )}

            {/* Successful payment */}
            {order?.status === 'paid' && (
                <div>
                    <p>Payment recieved. Thank you!</p>
                    <p>
                        Order total: $
                        {Number(order.total).toFixed(2)}
                    </p>
                </div>
            )}

            <hr />

            {/* Order history */}
            <h2>Your Orders</h2>

            {orders.length === 0 ? (
                <p>You haven't placed any orders yet.</p>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {orders.map(userOrder => (
                            <tr key={userOrder._id}>
                                <td>
                                    {new Date(
                                        userOrder.createdAt
                                    ).toLocaleDateString()}
                                </td>

                                <td>
                                    {userOrder.items.reduce(
                                        (total, item) =>
                                            total + item.quantity,
                                        0
                                    )}
                                </td>

                                <td>
                                    ${Number(userOrder.total).toFixed(2)}
                                </td>

                                <td>{userOrder.status}</td>

                                <td>
                                    {userOrder.status === 'pending' && (
                                        <button type="button" className="btn btn-primary" onClick={() => handlePay(userOrder)}>
                                            Pay
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

        </div>
    );
}

export default CheckoutPage;
