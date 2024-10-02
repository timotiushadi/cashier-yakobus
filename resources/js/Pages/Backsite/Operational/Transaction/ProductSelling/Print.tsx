import React, { useEffect } from "react";
import qz from "qz-tray";
import { data } from "jquery";

const PrintReceipt = () => {
    useEffect(() => {
        // Connect to QZ Tray when the component loads
        qz.websocket
            .connect()
            .then(() => {
                console.log("Connected to QZ Tray");
            })
            .catch((err) => {
                console.error("Failed to connect to QZ Tray", err);
            });

        // Cleanup: Disconnect QZ Tray on component unmount
        return () => {
            qz.websocket
                .disconnect()
                .then(() => {
                    console.log("Disconnected from QZ Tray");
                })
                .catch((err) => {
                    console.error("Failed to disconnect", err);
                });
        };
    }, []);

    const printReceipt = () => {
        const raw = [
            "\x1B" + "\x40", // init
            "\x1B" + "\x61" + "\x31", // center align
            "Canastota, NY  13032" + "\x0A",
            "\x0A", // line break
            "http://qz.io" + "\x0A", // text and line break
            "\x1B" + "\x45" + "\x0D", // bold on
            "Here's some bold text!",
            "\x1B" + "\x45" + "\x0A", // bold off
            "\x1D" + "\x56" + "\x30", // Full cut
        ];

        const sendData = raw.join("");

        // Find printer and send the print job
        qz.printers
            .find("80mm Series Printer")
            .then((printer) => {
                const config = qz.configs.create(printer); // Printer config

                const data = [
                    {
                        type: "raw",
                        data: sendData,
                        format: "plain",
                        options: { language: "ESCPOS", dotDensity: "double" },
                    },
                ];

                return qz.print(config, data); // Send the print job
            })
            .then(() => {
                console.log("Print job sent successfully!");
            })
            .catch((err) => {
                console.error("Failed to print", err);
            });
    };

    return (
        <div>
            <button onClick={printReceipt}>Print Receipt</button>
        </div>
    );
};

export default PrintReceipt;
