import {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useRef,
    InputHTMLAttributes,
} from "react";
import Inputmask from "inputmask";

export default forwardRef(function TextInput(
    {
        type = "text",
        className = "",
        isFocused = false,
        mask = "",
        ...props
    }: InputHTMLAttributes<HTMLInputElement> & {
        isFocused?: boolean;
        mask?: any;
    },
    ref,
) {
    const localRef = useRef<HTMLInputElement>(null);
    const initializedMask = useRef(false);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
        if (!initializedMask.current && mask && localRef.current) {
            Inputmask(mask).mask(localRef.current);
            initializedMask.current = true;
        }
    }, [isFocused, mask]);

    return (
        <input
            {...props}
            type={type}
            className={
                "border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm " +
                className
            }
            ref={localRef}
        />
    );
});
