export const ISTDate = () => {
    const currentTime = new Date();
    const showTime = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(currentTime);
    // console.log(showTime);
    const dateTime={};
    showTime.forEach((data)=>{
        dateTime[data.type]=data.value;
    })
    return `${dateTime.year}-${dateTime.month}-${dateTime.day}`;
};