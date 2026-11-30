export const ISTDate = () => {
    const currentTime = new Date();
    const showTime = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(currentTime);
    console.log(showTime);
};