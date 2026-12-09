import roboto500Url from "typeface-roboto/files/roboto-latin-500.woff2?url";

export const STICKER_FONT_FAMILY =
    'Roboto, Arial, "Helvetica Neue", Helvetica, sans-serif';
export const STICKER_FONT_WEIGHT = 500;

const STYLE_ID = "sticker-roboto-font";

let cssPromise: Promise<string> | null = null;

const toDataUri = async (url: string): Promise<string> => {
    const blob = await (await fetch(url)).blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
};

/**
 * Roboto @font-face as inline base64 CSS. Used twice: injected into the page
 * so the sticker preview/print renders Roboto, and handed to html-to-image as
 * `fontEmbedCSS` so the exported PNG has the same font. The export keeps
 * `skipFonts: true` because the cross-origin web fonts in the layout break it;
 * `fontEmbedCSS` bypasses that scan and only embeds this local file.
 */
export function getStickerFontCss(): Promise<string> {
    if (!cssPromise) {
        cssPromise = toDataUri(roboto500Url)
            .then((dataUri) => {
                const css = `@font-face{font-family:'Roboto';font-style:normal;font-weight:${STICKER_FONT_WEIGHT};font-display:block;src:url(${dataUri}) format('woff2');}`;
                if (!document.getElementById(STYLE_ID)) {
                    const style = document.createElement("style");
                    style.id = STYLE_ID;
                    style.textContent = css;
                    document.head.appendChild(style);
                }
                return css;
            })
            .catch((err) => {
                console.error("Failed to load sticker font", err);
                cssPromise = null;
                return "";
            });
    }
    return cssPromise;
}
