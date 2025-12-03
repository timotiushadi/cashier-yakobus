import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Separator } from "@/Components/ui/separator";
import { Building2, CreditCard, MapPin, Percent, Phone } from "lucide-react";

export default function SupplierInfo({ supplier }) {
    if (!supplier) {
        return (
            <Card className="flex-1 max-w-sm border-dashed border-muted-foreground/30 bg-muted/10">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                    Select a supplier to preview details here.
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="flex-1 max-w-sm border-emerald-200 bg-emerald-50/70 shadow-md transition hover:shadow-lg hover:bg-emerald-50">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold text-emerald-800 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-emerald-700" />
                    {supplier.name}
                </CardTitle>
                <p className="text-xs text-emerald-700/70">
                    Supplier #{supplier.no} — Year {supplier.year}
                </p>
            </CardHeader>

            <Separator className="bg-emerald-200 mb-2" />

            <CardContent className="text-sm space-y-3 text-gray-700">
                <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-emerald-600" />
                    <span>{supplier.contact || "—"}</span>
                </div>

                <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-emerald-600 mt-0.5" />
                    <span>{supplier.address || "No address provided"}</span>
                </div>

                <div className="flex items-center gap-2">
                    <Percent className="h-4 w-4 text-emerald-600" />
                    <span>Charity Rate: {supplier.charity_rate}%</span>
                </div>

                <Separator className="bg-emerald-200" />

                <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-emerald-600" />
                    <div className="flex flex-col leading-tight">
                        <span className="font-medium text-emerald-800">
                            {supplier.bca_account_number}
                        </span>
                        <span className="text-xs text-gray-600">
                            {supplier.bca_account_name}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
