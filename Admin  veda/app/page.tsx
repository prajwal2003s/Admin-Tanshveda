import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-amber-900 mb-2">Tanshveda Admin</h1>
          <p className="text-amber-700">Order tracking & customer management system</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-amber-200 bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-amber-900">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-amber-600">3</p>
            </CardContent>
          </Card>
          <Card className="border-amber-200 bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-amber-900">Pending Payment</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">1</p>
            </CardContent>
          </Card>
          <Card className="border-amber-200 bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-amber-900">In Dispatch</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">1</p>
            </CardContent>
          </Card>
          <Card className="border-amber-200 bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-amber-900">Delivered</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">1</p>
            </CardContent>
          </Card>
        </div>

        {/* Main CTA */}
        <Card className="border-amber-200 bg-white">
          <CardHeader>
            <CardTitle>Order Management</CardTitle>
            <CardDescription>View and manage all orders, payments, and customer communications</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/orders">
              <Button className="bg-amber-600 hover:bg-amber-700 text-white">
                Go to Orders Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
