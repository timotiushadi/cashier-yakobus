export type TotalSalesData = {
    last_month: number;
    this_month: number;
};

export type TotalTransactionsData = {
    last_month: number;
    this_month: number;
};

export type AverageTransactionValueData = {
    last_month: number;
    this_month: number;
};

export type ProductCountData = {
    total_product: number;
    new_product: number;
};

export type SupplierCountData = {
    total_supplier: number;
    new_supplier: number;
};

export type TodaySalesRow = {
    session_id: number;
    session_name: string;
    user_id: number;
    user_name: string;
    transaction_count: number;
    total_amount: number;
};

export type TodaySalesResponse = {
    total_sales_today: number;
    total_transactions_today: number;
    breakdown: TodaySalesRow[];
};

export type PaymentMethodBreakdownRow = {
    payment_method: string;
    count: number;
    total: number;
};

export type SixMonthSalesPoint = {
    month: string;
    total: number;
};

export type PaymentMethodMonthItem = {
    payment_method: string;
    count: number;
};

export type YoYMonthPoint = {
    month: string;
    this_year: number;
    last_year: number;
};

export type YoYResponse = {
    current_year: number;
    last_year: number;
    months: YoYMonthPoint[];
};

export type TopProductRow = {
    product_id: number;
    product_name: string;
    total_quantity: number;
};

export type TopSupplierRow = {
    supplier_id: number;
    supplier_name: string;
    estimated_value: number;
};

export type RecentSaleItem = {
    id: number;
    user?: {
        name: string;
        email: string;
    };
    formatted_time: string;
    selling_payment: {
        amount: number;
    };
};

export type LatestSalesResponse = {
    today_sales: number;
    latest_sales: RecentSaleItem[];
};
