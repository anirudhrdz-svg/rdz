import SwiftUI
import WidgetKit

// The Lock Screen already shows the time, so these focus on the date and next event.

struct CircularDateView: View {
    let entry: ClockEntry

    var body: some View {
        ZStack {
            AccessoryWidgetBackground()
            VStack(spacing: -2) {
                Text(entry.date.formatted(.dateTime.weekday(.abbreviated)).uppercased())
                    .font(Theme.rounded(10, .bold))
                    .widgetAccentable()
                Text(entry.date.formatted(.dateTime.day()))
                    .font(Theme.rounded(24, .semibold))
            }
        }
    }
}

struct RectangularView: View {
    let entry: ClockEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(entry.date.formatted(.dateTime.weekday(.wide).month(.abbreviated).day()))
                .font(Theme.rounded(13, .bold))
                .widgetAccentable()

            if let next = entry.events.first {
                Text(next.title)
                    .font(Theme.rounded(13, .medium))
                    .lineLimit(1)
                Text(next.timeDescription(relativeTo: entry.date))
                    .font(Theme.rounded(12))
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            } else {
                Text("No upcoming events")
                    .font(Theme.rounded(13))
                    .foregroundStyle(.secondary)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct InlineDateView: View {
    let entry: ClockEntry

    var body: some View {
        Label(
            entry.date.formatted(.dateTime.weekday(.abbreviated).month(.abbreviated).day()),
            systemImage: "calendar"
        )
    }
}
