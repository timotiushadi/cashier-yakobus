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

export type ConsignmentFinancialBucket = {
    gross_sales: number;
    charity_cut: number;
    vendor_payable: number;
};

export type ConsignmentFinancialGrowth = {
    gross_sales_pct: number;
    charity_cut_pct: number;
    vendor_payable_pct: number;
};

export type ConsignmentFinancialResponse = {
    this_month: ConsignmentFinancialBucket;
    last_month: ConsignmentFinancialBucket;
    all_time: ConsignmentFinancialBucket;
    growth: ConsignmentFinancialGrowth;
    avg_charity_rate: number;
};

export type ConsignmentOperationalResponse = {
    deposited_units: {
        this_month: number;
        all_time: number;
    };
    sold_units: {
        this_month: number;
        all_time: number;
    };
    returned_units: number;
    sell_through_rate: {
        this_month: number;
        all_time: number;
    };
    stock_alerts: {
        sold_out_count: number;
        low_stock_count: number;
    };
    variance: {
        total_records: number;
        sama_count: number;
        kurang_count: number;
        lebih_count: number;
        total_differences_qty: number;
        total_variance_amount: number;
        accuracy_rate: number;
    };
};

export type VendorCycleStatusResponse = {
    total_vendors: number;
    active_selling: number;
    counting: number;
    submitted: number;
    settlement_rate: number;
};

export type ConsignmentVendorItem = {
    supplier_id: number;
    supplier_name: string;
    charity_rate: number;
    units_sold: number;
    gross_sales: number;
    charity_cut: number;
    vendor_payable: number;
};

export type ComparisonPoint = {
    yw?: number;
    period?: string;
    label: string;
    short_label: string;
    sales: number;
    transactions: number;
    avg_basket: number;
    charity_cut: number;
    vendor_payable: number;
    deposited?: number;
    sold?: number;
    sell_through_rate?: number;
};

export type ComparisonGrowth = {
    sales_pct: number;
    transactions_pct: number;
    avg_basket_pct?: number;
    charity_cut_pct?: number;
    vendor_payable_pct?: number;
    sell_through_pct?: number;
};

export type WoWData = {
    current: ComparisonPoint;
    previous: ComparisonPoint;
    growth: ComparisonGrowth;
    history: ComparisonPoint[];
};

export type MoMData = {
    current: ComparisonPoint;
    previous: ComparisonPoint;
    growth: ComparisonGrowth;
    history: ComparisonPoint[];
};

export type YoYMonthComparisonItem = {
    month: string;
    month_name: string;
    this_year: number;
    last_year: number;
    this_year_trx: number;
    last_year_trx: number;
    growth_pct: number;
};

export type YoYComparisonData = {
    current: ComparisonPoint;
    previous: ComparisonPoint;
    growth: ComparisonGrowth;
    current_year: number;
    last_year: number;
    current_total: number;
    last_total: number;
    current_transactions: number;
    last_transactions: number;
    monthly_comparison: YoYMonthComparisonItem[];
};

export type ComparisonMetricsResponse = {
    wow: WoWData;
    mom: MoMData;
    yoy: YoYComparisonData;
};
