"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data: ordersData, error } = await supabase
          .from("orders")
          .select(`
            *,
            customers (name, email, phone)
          `)
          .order("created_at", { ascending: false });

        if (error) throw error;
        setOrders(ordersData || []);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusBadge = (status: string) => {
    const variants: { [key: string]: string } = {
      pending: "bg-yellow-100 text-yellow-800",
      shipped: "bg-blue-100 text-blue-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return variants[status] || "bg-gray-100 text-gray-800";
  };

  const getPaymentBadge = (status: string) => {
    const variants: { [key: string]: string } = {
      pending: "bg-red-100 text-red-800",
      completed: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
    };
    return variants[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-amber-900">Orders Dashboard</h1>
            <p className="text-amber-700">Manage all orders and customer requests</p>
          </div>
          <Link href="/">
            <Button variant="outline" className="border-amber-300">Back to Home</Button>
          </Link>
        </div>

        <Card className="border-amber-200 bg-white">
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8">Loading orders...</p>
            ) : orders.length === 0 ? (
              <p className="text-center py-8 text-gray-500">No orders found</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-200">
                      <TableHead className="text-amber-900">Order ID</TableHead>
                      <TableHead className="text-amber-900">Customer</TableHead>
                      <TableHead className="text-amber-900">Product</TableHead>
                      <TableHead className="text-amber-900">Amount</TableHead>
                      <TableHead className="text-amber-900">Payment</TableHead>
                      <TableHead className="text-amber-900">Status</TableHead>
                      <TableHead className="text-amber-900">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id} className="border-amber-100 hover:bg-amber-50">
                        <TableCell className="font-medium text-amber-900">{order.order_number}</TableCell>
                        <TableCell>{order.customers?.name}</TableCell>
                        <TableCell>{order.product_name}</TableCell>
                        <TableCell className="font-semibold">₹{order.total_amount}</TableCell>
                        <TableCell>
                          <Badge className={getPaymentBadge(order.payment_status)}>
                            {order.payment_status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(order.status)}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Link href={`/orders/${order.id}`}>
                            <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">
                              View Details
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
