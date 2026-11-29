import SwiftUI
import WidgetKit
import EventKit

struct ClockEntry: TimelineEntry {
    let date: Date
    let events: [CalendarEvent]
    let hasCalendarAccess: Bool
}

struct CalendarEvent: Identifiable {
    let id: String
    let title: String
    let start: Date
    let end: Date
    let isAllDay: Bool
    let color: Color

    /// "9:30 – 10:15 AM", "Tomorrow · 2:00 PM", "All day", "Wed · All day"
    func timeDescription(relativeTo now: Date) -> String {
        let cal = Calendar.current
        let time: String
        if isAllDay {
            time = "All day"
        } else {
            time = (start..<max(end, start)).formatted(.interval.hour().minute())
        }

        if cal.isDate(start, inSameDayAs: now) || (start < now && end > now) {
            return time
        } else if cal.isDateInTomorrow(start) {
            return "Tomorrow · \(time)"
        } else {
            return "\(start.formatted(.dateTime.weekday(.abbreviated))) · \(time)"
        }
    }
}

extension CalendarEvent {
    init(_ event: EKEvent) {
        self.init(
            id: event.eventIdentifier ?? UUID().uuidString,
            title: event.title ?? "Untitled",
            start: event.startDate,
            end: event.endDate,
            isAllDay: event.isAllDay,
            color: event.calendar?.cgColor.map { Color(cgColor: $0) } ?? Theme.accent
        )
    }
}

enum CalendarEvents {
    static var hasAccess: Bool {
        EKEventStore.authorizationStatus(for: .event) == .fullAccess
    }

    /// Events that haven't ended yet over the next `days` days, soonest first.
    static func upcoming(from date: Date, days: Int = 7, limit: Int = 8) -> [CalendarEvent] {
        guard hasAccess,
              let end = Calendar.current.date(byAdding: .day, value: days, to: date) else { return [] }

        let store = EKEventStore()
        let predicate = store.predicateForEvents(withStart: date, end: end, calendars: nil)
        return store.events(matching: predicate)
            .filter { $0.endDate > date }
            .sorted { $0.startDate < $1.startDate }
            .prefix(limit)
            .map(CalendarEvent.init)
    }
}

// MARK: - Sample data for previews and the widget gallery

extension CalendarEvent {
    static var samples: [CalendarEvent] {
        let now = Date()
        let cal = Calendar.current
        func at(_ hours: Double) -> Date { now.addingTimeInterval(hours * 3600) }
        return [
            CalendarEvent(id: "1", title: "Design review", start: at(1), end: at(1.75),
                          isAllDay: false, color: Color(red: 0.35, green: 0.55, blue: 1.0)),
            CalendarEvent(id: "2", title: "Lunch with Sam", start: at(3), end: at(4),
                          isAllDay: false, color: Color(red: 0.30, green: 0.80, blue: 0.55)),
            CalendarEvent(id: "3", title: "Yoga", start: cal.startOfDay(for: at(24)),
                          end: cal.startOfDay(for: at(48)), isAllDay: true,
                          color: Color(red: 0.75, green: 0.45, blue: 1.0)),
        ]
    }
}

extension ClockEntry {
    static var preview: ClockEntry {
        ClockEntry(date: .now, events: CalendarEvent.samples, hasCalendarAccess: true)
    }
}
