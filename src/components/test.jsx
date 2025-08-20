import React, { useState, useEffect, useRef } from "react";
import { X, ChevronDown, ChevronUp } from "lucide-react";
import dayjs from "dayjs";
import { ChevronLeft, ChevronRight } from "lucide-react";

const CreateMeeting = () => {
  const timeSlots = [
    "6:00 AM - 7:00 AM",
    "7:00 AM - 8:00 AM",
    "8:00 AM - 9:00 AM",
    "9:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 1:00 PM",
    "1:00 PM - 2:00 PM",
    "2:00 PM - 3:00 PM",
    "3:00 PM - 4:00 PM",
    "4:00 PM - 5:00 PM",
    "5:00 PM - 6:00 PM",
    "6:00 PM - 7:00 PM",
    "7:00 PM - 8:00 PM",
    "8:00 PM - 9:00 PM",
  ];

  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(today);

  const [allDay, setAllDay] = useState(false);
  const [repeat, setRepeat] = useState("Does not repeat");
  const [isOpen, setIsOpen] = useState(false);

  const [selectedSlot, setSelectedSlot] = useState(timeSlots[0]);
  const [isTimeOpen, setIsTimeOpen] = useState(false);

  const [startTime, endTime] = selectedSlot.split(" - ");


  const timeRef = useRef(null);
  const repeatRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (timeRef.current && !timeRef.current.contains(event.target)) {
        setIsTimeOpen(false);
      }
      if (repeatRef.current && !repeatRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const hours = Array.from({ length: 24 }, (_, i) =>
    i === 0 ? "12 AM" : i < 12 ? `${i} AM` : i === 12 ? "12 PM" : `${i - 12} PM`
  );

  const [currentDate, setCurrentDate] = useState(dayjs());
  const [view, setView] = useState("week");
  const [events, setEvents] = useState([]);
  const [dragging, setDragging] = useState(null);

  const getDays = () => {
    if (view === "day") return [currentDate];
    if (view === "3days")
      return [
        currentDate,
        currentDate.add(1, "day"),
        currentDate.add(2, "day"),
      ];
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
    <div className="w-full  min-h-screen p-4   sm:p-6 md:p-6  md:rounded-2xl">
      <div className="bg-white w-full rounded-2xl shadow-sm p-4 sm:p-6 mb-6">
        {/* Header Row */}
        <div className="flex w-full flex-col sm:flex-row gap-4 items-start sm:items-center">
          <button className="text-gray-600 hover:text-gray-800 transition-colors">
            <X size={24} />
          </button>

          {/* Title + Save */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center ">
            <input
              type="text"
              className="border-b-2 border-gray-300 w-full sm:w-72 lg:w-96 text-gray-800 text-lg sm:text-xl lg:text-2xl outline-none focus:border-blue-500 transition-colors pb-2"
              placeholder="Meeting title"
            />
            <button className="bg-[#2A2A72] hover:bg-blue-700 text-white text-sm sm:text-base px-5 sm:px-6 py-2 rounded-full transition-colors w-full sm:w-auto">
              Save
            </button>
          </div>
        </div>

        {/* Meeting Details */}
        <div className="flex flex-col md:flex-row flex-wrap gap-3 sm:gap-4 mt-6 items-start md:items-center">
          {/* Date */}
          <input
            type="date"
            value={startDate}
            min={today}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg bg-gray-100 border border-gray-200 px-3 py-2 text-sm sm:text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all w-full sm:w-auto"
          />

          {/* Start Time */}
          <div className="relative w-full sm:w-40" ref={timeRef}>
            <button
              onClick={() => setIsTimeOpen(!isTimeOpen)}
              disabled={allDay}
              className="flex items-center justify-between w-full rounded-lg bg-gray-100 border border-gray-200 px-3 py-2 text-sm sm:text-base text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              {startTime}
              {isTimeOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {isTimeOpen && (
              <div className="absolute mt-1 w-full max-h-40 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                {timeSlots.map((slot) => {
                  const [s] = slot.split(" - ");
                  return (
                    <button
                      key={slot}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setIsTimeOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Separator */}
          <span className="hidden sm:block text-gray-500 text-sm">to</span>

          {/* End Time */}
          <div className="w-full sm:w-40 rounded-lg bg-gray-100 border border-gray-200 px-3 py-2 text-sm sm:text-base text-gray-700">
            {endTime}
          </div>
        </div>

        {/* Repeat Dropdown */}
        <div className="mt-4 relative w-full sm:w-60" ref={repeatRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center justify-between w-full rounded-lg bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors py-2 px-3 text-sm sm:text-base"
          >
            {repeat}
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {isOpen && (
            <div className="absolute mt-1 w-full rounded-lg shadow-lg bg-white border border-gray-200 focus:outline-none z-20">
              <div className="py-1">
                {["Does not repeat", "Daily", "Weekly", "Monthly"].map(
                  (option) => (
                    <button
                      key={option}
                      onClick={() => {
                        setRepeat(option);
                        setIsOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors text-sm text-gray-700"
                    >
                      {option}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="w-full  bg-white rounded-xl flex gap-2 flex-col lg:flex-row">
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
                <button
                  onClick={goPrev}
                  className="text-[#3C3C3C] cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={goNext}
                  className="text-[#3C3C3C] cursor-pointer"
                >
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
              className="grid w-full  h-[60vh] sm:h-[70vh] md:h-[600px] overflow-auto"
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
              {hours.map((hour, i) => (
                <React.Fragment key={i}>
                  <div className="sticky left-0 z-10 md:mr-1 bg-white h-10 text-[10px] sm:text-xs text-gray-500 flex items-start justify-end pr-2 sm:pr-4 border-gray-300">
                    {hour}
                  </div>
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
        <div className="w-full mt-9 lg:w-80 space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="bg-white shadow-sm rounded-xl p-4 flex justify-between items-center"
            >
              <h2 className="text-sm md:text-base text-gray-800">
                Hello Brahm
              </h2>
              <button className="py-2 px-6 rounded-full bg-[#2A2A72] hover:bg-blue-700 text-white text-sm transition-colors">
                Join
              </button>
            </div>
          ))}
        </div>{/*  */}
      </div>
    </div>
  );
};

export default CreateMeeting;
