export const ISTTime = () => {
    const currentTime = new Date();
return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour:"2-digit",
        minute:"2-digit",
        second:"2-digit"
    }).format(currentTime);
    // console.log(showTime);
};