const { parse } = require("tldts");
const { fxList, fxGlobalRemovedParams } = require("../assets/fxList.js");
const spoilerRegex = /\|\|([^\|]+)\|\|/;

module.exports = { fx };

/**
 * @param {String} text 
 * @returns {{urlList: String | null, buttonUrl: String | null}}
 */
function fx(text, reload = false){
    if(!text) return null;
    let urlList = "";
    let buttonUrl = "";
    extractURLs(text)?.forEach((extracted, i) => {
        let parsedHostname = parse(extracted.url.hostname);
        let fxMatch = matchFx(extracted.url);
        if(!fxMatch) return;

        [...extracted.url.searchParams.keys()].forEach(param => {
            if(fxMatch.removedSearchParams.map(s => new RegExp(`^${s}$`, "i")).some(r => r.test(param)) ||
            fxGlobalRemovedParams.params.includes(param) ||
            fxGlobalRemovedParams.prefixes.some(prefix => param.startsWith(prefix)))
            extracted.url.searchParams.delete(param);
        });

        if(!buttonUrl) buttonUrl = extracted.url.href;

        let newSubdomain = fxMatch.preservesWWW ? parsedHostname.subdomain : removeWWWSubdomain(parsedHostname.subdomain);
        let newHostname = attachSubdomain(fxMatch.preservesSubdomains ? newSubdomain : "") + randomSelect(fxMatch.replacementDomains);
        extracted.url.hostname = newHostname;

        if(reload) extracted.url.searchParams.set("_sosfxr", Math.floor(Math.random() * 10000).toString());

        if(extracted.url.href === extracted.text) return;
        urlList += (extracted.suppressEmbeds ? `<${extracted.url.href}>` : extracted.url.href) + "\n";
    });
    
    if(!urlList.length) return {urlList: null, buttonUrl: null};
    if(spoilerRegex.test(text)) urlList = `||${urlList}||`;
    return {urlList, buttonUrl};
}

/**
 * @param {String} content 
 */
function extractURLs(content){
    var reg_ex = /<?(https?:\/\/[^\s<]+[^<.,:;"'|)\]\s])>?/gi;
    return content.match(reg_ex)
    ?.filter(raw => URL.canParse(removeAngleBrackets(raw)))
    ?.map(raw => {
        let url = new URL(removeAngleBrackets(raw));
        return { url, text: url.href, suppressEmbeds: detectAngleBrackets(raw) };
    });
}

function matchFx(url){
    let parsedHostname = parse(url.hostname);
    return fxList.find(fx =>
        fx.matchDomains.includes(parsedHostname.domain)
        && (!fx.matchPaths.length || fx.matchPaths.some(path => url.pathname.startsWith(path)))
    );
}

function removeAngleBrackets(url){
    return url.replaceAll(/(<|>)/g, "");
}

function detectAngleBrackets(raw){
    return /<.+>/.test(raw);
}

function removeWWWSubdomain(subdomain){
    if(subdomain === "www") return "";
    return subdomain.replace(/^www\./i, "");
}

function attachSubdomain(subdomain){
    return subdomain ? subdomain + "." : "";
}

function randomSelect(array){
    return array.length ? array[Math.floor(Math.random() * array.length)] : null;
}
