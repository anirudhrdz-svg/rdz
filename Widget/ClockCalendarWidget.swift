import SwiftUI
import WidgetKit

@main
struct ClockCalendarWidgetBundle: WidgetBundle {
    var body: some Widget {
        ClockCalendarWidget()
    }
}

struct ClockCalendarWidget: Widget {
    let kind = "ClockCalendarWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: ClockProvider()) { entry in
            ClockCalendarEntryView(entry: entry)
        }
        .configurationDisplayName("Clock & Calendar")
        .description("The time, today's date and this month at a glance.")
        .supportedFamilies([
            .systemSmall, .systemMedium, .systemLarge,
            .accessoryCircular, .accessoryRectangular, .accessoryInline,
        ])
    }
}

struct ClockCalendarEntryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ClockEntry

    var body: some View {
        if isAccessory {
            content
                .containerBackground(for: .widget) { Color.clear }
        } else {
            // The photo is always the backdrop, so text is always light,
            // regardless of the system's light/dark appearance.
            content
                .foregroundStyle(.white)
                .environment(\.colorScheme, .dark)
                .containerBackground(for: .widget) { WidgetBackground(family: family) }
        }
    }

    @ViewBuilder
    private var content: some View {
        switch family {
        case .systemMedium: MediumClockView(entry: entry)
        case .systemLarge, .systemExtraLarge: LargeClockView(entry: entry)
        case .accessoryCircular: CircularDateView(entry: entry)
        case .accessoryRectangular: RectangularView(entry: entry)
        case .accessoryInline: InlineDateView(entry: entry)
        default: SmallClockView(entry: entry)
        }
    }

    private var isAccessory: Bool {
        [.accessoryCircular, .accessoryRectangular, .accessoryInline].contains(family)
    }
}

#Preview("Small", as: .systemSmall) {
    ClockCalendarWidget()
} timeline: {
    ClockEntry.preview
}

#Preview("Medium", as: .systemMedium) {
    ClockCalendarWidget()
} timeline: {
    ClockEntry.preview
}

#Preview("Large", as: .systemLarge) {
    ClockCalendarWidget()
} timeline: {
    ClockEntry.preview
}

#Preview("Lock Screen", as: .accessoryRectangular) {
    ClockCalendarWidget()
} timeline: {
    ClockEntry.preview
}

#Preview("Circular", as: .accessoryCircular) {
    ClockCalendarWidget()
} timeline: {
    ClockEntry.preview
}
