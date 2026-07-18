import {
  Banknote,
  Receipt,
  Wallet,
  Users,
  Truck,
  Package,
  AlertTriangle,
  PackageX,
} from "lucide-react";
import { Types } from "mongoose";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { SalesInvoice } from "@/models/SalesInvoice";
import { Customer } from "@/models/Customer";
import { Supplier } from "@/models/Supplier";
import { Product } from "@/models/Product";
import { getNearExpiryBatches, getLowStockProducts } from "@/lib/services/batch.service";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils/money";
import { SalesTrendChart, type TrendPoint } from "@/components/dashboard/sales-trend-chart";

const TREND_DAYS = 14;

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function DashboardPage() {
  const session = await auth();
  await connectToDatabase();

  const organizationId = session!.user.organizationId;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  // $dateToString below groups by UTC calendar day, so the trend's day buckets
  // are constructed in UTC too — mixing local-time arithmetic with a UTC-grouped
  // aggregation would silently shift every key by a day near local midnight.
  const startOfTodayUTC = new Date();
  startOfTodayUTC.setUTCHours(0, 0, 0, 0);
  const trendStart = new Date(startOfTodayUTC);
  trendStart.setUTCDate(trendStart.getUTCDate() - (TREND_DAYS - 1));

  const [todaysInvoices, totalCustomers, totalSuppliers, totalProducts, nearExpiry, lowStock, trendRows] =
    await Promise.all([
      SalesInvoice.find({
        organizationId,
        invoiceDate: { $gte: startOfToday },
        status: { $in: ["CONFIRMED", "PRINTED"] },
      }).lean(),
      Customer.countDocuments({ organizationId, isActive: true }),
      Supplier.countDocuments({ organizationId, isActive: true }),
      Product.countDocuments({ organizationId, isActive: true }),
      getNearExpiryBatches(organizationId),
      getLowStockProducts(organizationId),
      SalesInvoice.aggregate([
        {
          $match: {
            organizationId: new Types.ObjectId(organizationId),
            invoiceDate: { $gte: trendStart },
            status: { $in: ["CONFIRMED", "PRINTED"] },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$invoiceDate" } },
            total: { $sum: "$netTotal" },
          },
        },
      ]),
    ]);

  const todaysSalesTotal = todaysInvoices.reduce((sum, inv) => sum + (inv.netTotal ?? 0), 0);
  const pendingPayments = todaysInvoices.reduce((sum, inv) => sum + (inv.balanceAmount ?? 0), 0);

  const totalsByDay = new Map(trendRows.map((r) => [r._id as string, r.total as number]));
  const trend: TrendPoint[] = Array.from({ length: TREND_DAYS }, (_, i) => {
    const d = new Date(trendStart);
    d.setUTCDate(d.getUTCDate() + i);
    const key = dayKey(d);
    return { date: key, total: totalsByDay.get(key) ?? 0 };
  });

  const cards = [
    { title: "Today's Sales", value: formatCurrency(todaysSalesTotal), icon: Banknote },
    { title: "Today's Invoices", value: String(todaysInvoices.length), icon: Receipt },
    { title: "Pending Payments (Today)", value: formatCurrency(pendingPayments), icon: Wallet },
    { title: "Total Customers", value: String(totalCustomers), icon: Users },
    { title: "Total Suppliers", value: String(totalSuppliers), icon: Truck },
    { title: "Total Products", value: String(totalProducts), icon: Package },
    { title: "Near Expiry Batches", value: String(nearExpiry.length), icon: AlertTriangle },
    { title: "Low Stock Products", value: String(lowStock.length), icon: PackageX },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <card.icon className="size-5 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-muted-foreground">{card.title}</div>
                <div className="text-xl font-semibold">{card.value}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales Trend</CardTitle>
          <CardDescription>Confirmed sales total for each of the last {TREND_DAYS} days</CardDescription>
        </CardHeader>
        <CardContent>
          <SalesTrendChart points={trend} />
        </CardContent>
      </Card>
    </div>
  );
}
