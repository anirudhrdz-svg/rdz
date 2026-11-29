import WidgetKit

struct ClockProvider: TimelineProvider {
    func placeholder(in context: Context) -> ClockEntry {
        .preview
    }

    func getSnapshot(in context: Context, completion: @escaping (ClockEntry) -> Void) {
        let events = CalendarEvents.upcoming(from: .now)
        if context.isPreview && events.isEmpty {
            completion(.preview)
        } else {
            completion(ClockEntry(date: .now, events: events, hasCalendarAccess: CalendarEvents.hasAccess))
        }
    }

    /// One entry per minute for the next hour, aligned to the top of each minute.
    /// Entries are pre-built, so this costs a single refresh per hour from the widget budget.
    func getTimeline(in context: Context, completion: @escaping (Timeline<ClockEntry>) -> Void) {
        let now = Date()
        let cal = Calendar.current
        let startOfMinute = cal.dateInterval(of: .minute, for: now)?.start ?? now
        let events = CalendarEvents.upcoming(from: now)
        let hasAccess = CalendarEvents.hasAccess

        let entries: [ClockEntry] = (0..<60).compactMap { offset in
            guard let date = cal.date(byAdding: .minute, value: offset, to: startOfMinute) else { return nil }
            return ClockEntry(
                date: date,
                events: events.filter { $0.end > date },
                hasCalendarAccess: hasAccess
            )
        }

        completion(Timeline(entries: entries, policy: .atEnd))
    }
}
