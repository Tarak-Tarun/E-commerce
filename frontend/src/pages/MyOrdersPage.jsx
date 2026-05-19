import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Link } from 'react-router-dom'; // Assuming react-router-dom is used for routing

const fetchMyOrders = async () => {
    const { data } = await axios.get('/api/orders/my-orders');
    // Ensure data is sorted by date, newest first (backend already does this, but good to be explicit)
    data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return data;
};

const MyOrdersPage = () => {
    const { data: orders, isLoading, isError, error } = useQuery({
        queryKey: ['my-orders'],
        queryFn: fetchMyOrders,
    });

    if (isLoading) {
        return <div className="container mx-auto p-4 text-center">Loading your orders...</div>;
    }

    if (isError) {
        return <div className="container mx-auto p-4 text-center text-red-500">Error loading orders: {error.message}</div>;
    }

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-6">My Orders</h1>

            {orders && orders.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-gray-600">You haven't placed any orders yet.</p>
                    <Link to="/products" className="text-blue-500 hover:underline mt-4 inline-block">
                        Browse Products
                    </Link>
                </div>
            ) : (
                <div className="space-y-8">
                    {orders?.map((order) => (
                        <div key={order.id} className="bg-white shadow-md rounded-lg p-6 border border-gray-200">
                            {/* Order Summary */}
                            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
                                <div>
                                    <p className="text-sm text-gray-500">Order ID: <span className="font-medium text-gray-700">{order.id}</span></p>
                                    <p className="text-sm text-gray-500">Date: <span className="font-medium text-gray-700">{new Date(order.created_at).toLocaleDateString()}</span></p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-semibold text-gray-800">Total: ${order.total_amount.toFixed(2)}</p>
                                    <p className="text-sm text-gray-600">Status: <span className="font-medium text-gray-800 capitalize">{order.status}</span></p>
                                </div>
                            </div>

                            {/* Order Items */}
                            <div className="mb-4">
                                <h3 className="text-lg font-semibold mb-3 text-gray-700">Items:</h3>
                                <ul className="space-y-3">
                                    {order.items.map((item) => (
                                        <li key={item.id} className="flex items-center justify-between text-sm text-gray-600">
                                            <div>
                                                <p className="font-medium text-gray-800">{item.product_title}</p>
                                                <p>Quantity: {item.quantity}</p>
                                            </div>
                                            <div className="text-right">
                                                <p>Unit Price: ${item.product_price.toFixed(2)}</p>
                                                <p>Subtotal: ${item.subtotal.toFixed(2)}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Payment and Shipping Info (Optional, can be expanded for Bonus 14) */}
                            <div className="text-sm text-gray-500 border-t border-gray-200 pt-4">
                                <p>Payment Method: <span className="font-medium text-gray-700 capitalize">{order.payment_method}</span></p>
                                <p>Payment Status: <span className="font-medium text-gray-700 capitalize">{order.payment_status}</span></p>
                                {order.shipping_address && (
                                    <div className="mt-2">
                                        <p>Shipping Address:</p>
                                        <p>{order.shipping_address.street}</p>
                                        <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zipcode}</p>
                                        <p>{order.shipping_address.country}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrdersPage;
