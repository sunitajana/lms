export const ISTDate = () => {
    const currentTime = new Date();
    const showTime = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        hour:"2-digit",
        minute:"2-digit"
    }).formatToParts(currentTime);
    // console.log(showTime);
};