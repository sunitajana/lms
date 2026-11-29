export const ISTDate = () => {
    const currentTime = new Date();
return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour:"2-digit",
        minute:"2-digit",
        second:"2-digit"
    }).formatToParts(currentTime);
    // console.log(showTime);
};