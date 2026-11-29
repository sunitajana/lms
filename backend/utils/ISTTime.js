export const ISTDate = () => {
    const currentTime = new Time();
    const showTime = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
    }).formatToParts(currentTime);
    // console.log(showTime);
};