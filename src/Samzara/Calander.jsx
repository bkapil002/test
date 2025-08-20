import React, { useState } from "react";
import dayjs from "dayjs";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Calander = () => {
  const hours = Array.from({ length: 24 }, (_, i) =>
    i === 0 ? "12 AM" : i < 12 ? `${i} AM` : i === 12 ? "12 PM" : `${i - 12} PM`
  );

  const [currentDate, setCurrentDate] = useState(dayjs());
  const [view, setView] = useState("week"); // "day" | "3days" | "week"
  const [events, setEvents] = useState([]);
  const [dragging, setDragging] = useState(null);

  const getDays = () => {
    if (view === "day") return [currentDate];
    if (view === "3days")
      return [currentDate, currentDate.add(1, "day"), currentDate.add(2, "day")];
    return Array.from({ length: 7 }, (_, i) =>
      currentDate.startOf("week").add(i, "day")
    );
  };

  const days = getDays();

  // Navigation
  const goToday = () => setCurrentDate(dayjs());
  const goPrev = () =>
    setCurrentDate(
      view === "day"
        ? currentDate.subtract(1, "day")
        : view === "3days"
        ? currentDate.subtract(3, "day")
        : currentDate.subtract(1, "week")
    );
  const goNext = () =>
    setCurrentDate(
      view === "day"
        ? currentDate.add(1, "day")
        : view === "3days"
        ? currentDate.add(3, "day")
        : currentDate.add(1, "week")
    );

  // Drag logic for events
  const handleMouseDown = (day, hour) => {
    setDragging({ day, startHour: hour, endHour: hour });
  };

  const handleMouseEnter = (day, hour) => {
    if (dragging && dragging.day.isSame(day, "day")) {
      setDragging({ ...dragging, endHour: hour });
    }
  };

  const handleMouseUp = () => {
    if (dragging) {
      const { day, startHour, endHour } = dragging;
      const newEvent = {
        id: Date.now(),
        day: day.startOf("day"),
        startHour: Math.min(startHour, endHour),
        endHour: Math.max(startHour, endHour) + 1,
      };
      setEvents([...events, newEvent]);
      setDragging(null);
    }
  };

  return (
    <div className="w-full h-screen p-2 md:p-4 bg-white rounded-xl flex flex-col lg:flex-row">
      {/* Calendar Section */}
      <div className="w-full lg:w-2/3 mb-4 lg:mb-0">
        <div className="bg-white shadow-xl p-4 md:p-6 lg:p-9 rounded-2xl">
          {/* Header */}
          <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
            <div className="flex gap-2 items-center">
              <button
                onClick={goToday}
                className="px-3 py-1 md:px-4 md:py-2 text-sm cursor-pointer bg-gray-200 rounded-full hover:bg-gray-100"
              >
                Today
              </button>
              <button onClick={goPrev} className="text-[#3C3C3C] cursor-pointer">
                <ChevronLeft size={20} />
              </button>
              <button onClick={goNext} className="text-[#3C3C3C] cursor-pointer">
                <ChevronRight size={20} />
              </button>
              <span className="font-medium text-sm text-[#3C3C3C]">
                {days[0].format("MMM D")} –{" "}
                {days[days.length - 1].format("MMM D, YYYY")}
              </span>
            </div>

            {/* View Switch */}
            <div className="flex text-sm">
              <button
                onClick={() => setView("day")}
                className={`px-3 md:px-6 py-2 rounded-l-[30px] ${
                  view === "day"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-[#3C3C3C]"
                }`}
              >
                Day
              </button>
              <button
                onClick={() => setView("3days")}
                className={`px-3 md:px-4 py-2 ${
                  view === "3days"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-[#3C3C3C]"
                }`}
              >
                3 Days
              </button>
              <button
                onClick={() => setView("week")}
                className={`px-3 md:px-6 py-2 rounded-r-[30px] ${
                  view === "week"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-[#3C3C3C]"
                }`}
              >
                Week
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div
            className="grid w-full h-[60vh] sm:h-[70vh] md:h-[600px] overflow-auto"
            style={{
              gridTemplateColumns: `60px repeat(${days.length}, minmax(90px, 1fr))`,
            }}
            onMouseUp={handleMouseUp}
          >
            {/* Empty top-left corner */}
            <div></div>

            {/* Days row */}
            {days.map((day, idx) => (
              <div
                key={idx}
                className="flex border-r-[#e3e3e3] border-b-[#cacaca] flex-col items-center justify-center mb-3 font-medium text-xs sm:text-sm min-w-[90px] bg-white sticky top-0 z-10"
              >
                {day.format("ddd")}
                <span className="text-[10px] sm:text-xs text-gray-500">
                  {day.format("D")}
                </span>
              </div>
            ))}

            {/* Hours + slots */}
            {hours.map((hour, i) => (
              <React.Fragment key={i}>
                {/* Hour column (sticky left) */}
                <div className="sticky left-0 z-10 bg-white h-10 text-[10px] sm:text-xs text-gray-500 flex items-start justify-end pr-2 sm:pr-4 border-gray-300">
                  {hour}
                </div>

                {/* Day cells */}
                {days.map((day, j) => {
                  const isDragging =
                    dragging &&
                    dragging.day.isSame(day, "day") &&
                    i >= Math.min(dragging.startHour, dragging.endHour) &&
                    i <= Math.max(dragging.startHour, dragging.endHour);

                  return (
                    <div
                      key={`${i}-${j}`}
                      className={`relative border-b border-r border-r-gray-300 border-b-gray-400 
                        h-10 cursor-pointer min-w-[90px] sm:min-w-[100px]
                        ${isDragging ? "bg-blue-200" : "hover:bg-blue-50"}`}
                      onMouseDown={() => handleMouseDown(day, i)}
                      onMouseEnter={() => handleMouseEnter(day, i)}
                    >
                      {/* Render events */}
                      {events
                        .filter(
                          (ev) =>
                            ev.day.isSame(day, "day") &&
                            i >= ev.startHour &&
                            i < ev.endHour
                        )
                        .map((ev) => (
                          <div
                            key={ev.id}
                            className="absolute inset-1 bg-blue-500 text-white text-[10px] sm:text-xs rounded-md px-1 py-0.5"
                          >
                            Event
                          </div>
                        ))}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-full lg:w-1/3 p-2 space-y-4">
        <div className="flex gap-2 px-4 py-6 justify-between items-center shadow-md rounded-xl">
          <h1 className="text-sm md:text-base">Hello Brahm</h1>
          <button className="py-1 px-4 md:px-6 rounded-2xl bg-blue-500 text-white text-xs md:text-sm">
            Join
          </button>
        </div>
        <div className="flex gap-2 px-4 py-6 justify-between items-center shadow-md rounded-xl">
          <h1 className="text-sm md:text-base">Hello Brahm</h1>
          <button className="py-1 px-4 md:px-6 rounded-2xl bg-blue-500 text-white text-xs md:text-sm">
            Join
          </button>
        </div>
        <div className="flex gap-2 px-4 py-6 justify-between items-center shadow-md rounded-xl">
          <h1 className="text-sm md:text-base">Hello Brahm</h1>
          <button className="py-1 px-4 md:px-6 rounded-2xl bg-blue-500 text-white text-xs md:text-sm">
            Join
          </button>
        </div>
      </div>
    </div>
  );
};

export default Calander;
