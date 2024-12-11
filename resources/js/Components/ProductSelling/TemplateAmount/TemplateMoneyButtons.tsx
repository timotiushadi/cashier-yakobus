import { Button } from "@/Components/ui/button";
import moneyAmounts from "@/Data/Json/Money.json";

export default function TemplateMoneyButtons({ setAmountReceived }) {
    return (
        <div className="grid grid-cols-3 gap-2 ">
            {moneyAmounts.map(({ id, amount }) => (
                <Button
                    key={id}
                    type="button"
                    onClick={() =>
                        setAmountReceived((prevAmount) => prevAmount + amount)
                    }
                    className="p-6 text-lg border rounded-lg bg-green-500 text-white font-semibold shadow hover:bg-green-600 transition duration-200"
                >
                    {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                    }).format(amount)}
                </Button>
            ))}
            <Button
                type="button"
                onClick={() => setAmountReceived(0)}
                className="col-span-3 text-lg p-6 border rounded-lg bg-red-500 text-white font-semibold shadow hover:bg-red-600 transition duration-200"
            >
                Clear Received
            </Button>
        </div>
    );
}
