import SwiftUI
import WidgetKit

// MARK: - Small: weekday, time, date and this week

struct SmallClockView: View {
    let entry: ClockEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            WeekdayLabel(date: entry.date)
            Spacer(minLength: 0)
            TimeText(date: entry.date, size: 44)
            LongDateText(date: entry.date, size: 14)
            Spacer(minLength: 0)
            WeekStrip(date: entry.date)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

// MARK: - Medium: clock on the left, month on the right

struct MediumClockView: View {
    let entry: ClockEntry

    var body: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 0) {
                WeekdayLabel(date: entry.date)
                Spacer(minLength: 0)
                TimeText(date: entry.date, size: 46)
                LongDateText(date: entry.date)
                Spacer(minLength: 0)
                nextUp
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)

            GlassPanel(padding: 8) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(entry.date.formatted(.dateTime.month(.wide)).uppercased())
                        .font(Theme.rounded(10, .bold))
                        .tracking(1)
                        .foregroundStyle(Theme.accent)
                    MonthGrid(
                        date: entry.date,
                        cellSize: 15,
                        fontSize: 9.5,
                        rowSpacing: MonthGrid.rowCount(for: entry.date) > 5 ? 0 : 2
                    )
                }
            }
            .frame(maxWidth: .infinity)
        }
    }

    @ViewBuilder
    private var nextUp: some View {
        if let next = entry.events.first {
            HStack(spacing: 6) {
                Circle().fill(next.color).frame(width: 6, height: 6)
                Text(next.title)
                    .font(Theme.rounded(11, .semibold))
                    .lineLimit(1)
            }
            .legible()
        }
    }
}

// MARK: - Large: clock header, full month, upcoming events

struct LargeClockView: View {
    let entry: ClockEntry

    var body: some View {
        let rows = MonthGrid.rowCount(for: entry.date)

        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .bottom) {
                VStack(alignment: .leading, spacing: 2) {
                    WeekdayLabel(date: entry.date)
                    TimeText(date: entry.date, size: 48)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 2) {
                    Text(entry.date.formatted(.dateTime.month(.wide).day()))
                        .font(Theme.rounded(17, .semibold))
                    Text(entry.date.formatted(.dateTime.year()))
                        .font(Theme.rounded(13, .medium))
                        .foregroundStyle(.white.opacity(0.8))
                }
                .legible()
                .padding(.bottom, 6)
            }

            Spacer(minLength: 0)

            GlassPanel {
                VStack(alignment: .leading, spacing: 10) {
                    MonthGrid(date: entry.date, cellSize: 22, fontSize: 12.5, rowSpacing: rows > 5 ? 0 : 3)

                    Rectangle()
                        .fill(.white.opacity(0.18))
                        .frame(height: 0.5)

                    events(limit: 2)
                }
            }
        }
    }

    @ViewBuilder
    private func events(limit: Int) -> some View {
        if !entry.hasCalendarAccess {
            Label("Open the app to show your events", systemImage: "calendar.badge.plus")
                .font(Theme.rounded(12, .medium))
                .foregroundStyle(.secondary)
        } else if entry.events.isEmpty {
            Label("Nothing coming up", systemImage: "sparkles")
                .font(Theme.rounded(12, .medium))
                .foregroundStyle(.secondary)
        } else {
            VStack(alignment: .leading, spacing: 8) {
                ForEach(entry.events.prefix(limit)) { event in
                    EventRow(event: event, now: entry.date)
                }
            }
        }
    }
}
