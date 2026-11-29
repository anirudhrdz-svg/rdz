import SwiftUI
import WidgetKit

enum Theme {
    /// Warm amber accent, picked to match the sunlight in the background photo.
    static let accent = Color(red: 1.00, green: 0.76, blue: 0.32)

    static func rounded(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font {
        .system(size: size, weight: weight, design: .rounded)
    }
}

extension View {
    /// Soft shadow so white text stays readable over any part of the photo.
    func legible() -> some View {
        shadow(color: .black.opacity(0.45), radius: 4, x: 0, y: 1)
    }
}

/// Photo background (asset "WidgetBackground") with dark scrims placed
/// where each widget size puts its text, so the time and date stay crisp.
struct WidgetBackground: View {
    let family: WidgetFamily

    var body: some View {
        ZStack {
            Image("WidgetBackground")
                .resizable()
                .scaledToFill()

            // Even dim over the whole photo.
            Color.black.opacity(0.18)

            // Directional scrim under the text.
            switch family {
            case .systemMedium:
                LinearGradient(colors: [.black.opacity(0.60), .black.opacity(0.05)],
                               startPoint: .leading, endPoint: .trailing)
            case .systemLarge, .systemExtraLarge:
                LinearGradient(colors: [.black.opacity(0.55), .clear, .black.opacity(0.35)],
                               startPoint: .top, endPoint: .bottom)
            default:
                LinearGradient(colors: [.black.opacity(0.35), .black.opacity(0.10), .black.opacity(0.60)],
                               startPoint: .top, endPoint: .bottom)
            }
        }
    }
}

/// Dark translucent card used behind the calendar grid and event list.
struct GlassPanel<Content: View>: View {
    var padding: CGFloat = 10
    @ViewBuilder var content: Content

    var body: some View {
        content
            .padding(padding)
            .background {
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(.black.opacity(0.38))
                    .overlay {
                        RoundedRectangle(cornerRadius: 16, style: .continuous)
                            .strokeBorder(.white.opacity(0.18), lineWidth: 0.5)
                    }
            }
    }
}

/// Large, light-weight clock face. Respects the user's 12/24-hour setting.
struct TimeText: View {
    let date: Date
    var size: CGFloat

    private static let periodFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = .current
        return f
    }()

    private static var uses12Hour: Bool {
        DateFormatter.dateFormat(fromTemplate: "j", options: 0, locale: .current)?.contains("a") ?? false
    }

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: size * 0.06) {
            Text(date, format: .dateTime.hour(.defaultDigits(amPM: .omitted)).minute(.twoDigits))
                .font(Theme.rounded(size, .light))
                .monospacedDigit()
                .contentTransition(.numericText())

            if Self.uses12Hour {
                Text(period)
                    .font(Theme.rounded(size * 0.3, .semibold))
                    .foregroundStyle(.secondary)
            }
        }
        .lineLimit(1)
        .minimumScaleFactor(0.5)
        .legible()
        .widgetAccentable()
    }

    private var period: String {
        Calendar.current.component(.hour, from: date) < 12
            ? Self.periodFormatter.amSymbol
            : Self.periodFormatter.pmSymbol
    }
}

/// Small uppercase label, e.g. "SUNDAY".
struct WeekdayLabel: View {
    let date: Date

    var body: some View {
        Text(date.formatted(.dateTime.weekday(.wide)).uppercased())
            .font(Theme.rounded(11, .bold))
            .tracking(1.2)
            .foregroundStyle(Theme.accent)
            .legible()
            .widgetAccentable()
    }
}

/// "November 29"
struct LongDateText: View {
    let date: Date
    var size: CGFloat = 15

    var body: some View {
        Text(date.formatted(.dateTime.month(.wide).day()))
            .font(Theme.rounded(size, .semibold))
            .foregroundStyle(.white.opacity(0.9))
            .lineLimit(1)
            .legible()
    }
}

/// Today's highlight: a filled accent circle with white text.
struct DayBadge: View {
    let text: String
    var size: CGFloat
    var fontSize: CGFloat
    var isToday: Bool
    var isDimmed: Bool = false

    var body: some View {
        Text(text)
            .font(Theme.rounded(fontSize, isToday ? .bold : .medium))
            .monospacedDigit()
            .foregroundStyle(isToday ? Color.black.opacity(0.85)
                                     : .white.opacity(isDimmed ? 0.5 : 0.95))
            .frame(width: size, height: size)
            .background {
                if isToday {
                    Circle().fill(Theme.accent).widgetAccentable()
                }
            }
    }
}

/// The current week as a single row of dates.
struct WeekStrip: View {
    let date: Date

    var body: some View {
        let cal = Calendar.current
        let start = cal.dateInterval(of: .weekOfYear, for: date)?.start ?? date
        let days = (0..<7).compactMap { cal.date(byAdding: .day, value: $0, to: start) }

        HStack(spacing: 0) {
            ForEach(days, id: \.self) { day in
                DayBadge(
                    text: day.formatted(.dateTime.day()),
                    size: 19,
                    fontSize: 11,
                    isToday: cal.isDate(day, inSameDayAs: date),
                    isDimmed: day < cal.startOfDay(for: date)
                )
                .frame(maxWidth: .infinity)
            }
        }
    }
}

/// Month calendar grid that respects the locale's first weekday.
struct MonthGrid: View {
    let date: Date
    var cellSize: CGFloat = 20
    var fontSize: CGFloat = 11
    var rowSpacing: CGFloat = 3

    var body: some View {
        let cal = Calendar.current
        let cells = Self.cells(for: date, calendar: cal)
        let today = cal.component(.day, from: date)

        VStack(spacing: rowSpacing) {
            HStack(spacing: 0) {
                ForEach(Array(Self.weekdaySymbols(cal).enumerated()), id: \.offset) { _, symbol in
                    Text(symbol)
                        .font(Theme.rounded(fontSize * 0.85, .semibold))
                        .foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity)
                }
            }

            ForEach(0..<(cells.count / 7), id: \.self) { row in
                HStack(spacing: 0) {
                    ForEach(0..<7, id: \.self) { col in
                        Group {
                            if let day = cells[row * 7 + col] {
                                DayBadge(text: "\(day)", size: cellSize, fontSize: fontSize,
                                         isToday: day == today, isDimmed: day < today)
                            } else {
                                Color.clear.frame(width: cellSize, height: cellSize)
                            }
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
            }
        }
    }

    static func rowCount(for date: Date) -> Int {
        cells(for: date, calendar: .current).count / 7
    }

    /// Day numbers padded with `nil` so the array splits into full weeks.
    static func cells(for date: Date, calendar cal: Calendar) -> [Int?] {
        guard let month = cal.dateInterval(of: .month, for: date),
              let range = cal.range(of: .day, in: .month, for: date) else { return [] }
        let firstWeekday = cal.component(.weekday, from: month.start)
        let leading = (firstWeekday - cal.firstWeekday + 7) % 7
        var cells: [Int?] = Array(repeating: nil, count: leading) + range.map { Optional($0) }
        while cells.count % 7 != 0 { cells.append(nil) }
        return cells
    }

    static func weekdaySymbols(_ cal: Calendar) -> [String] {
        let symbols = cal.veryShortStandaloneWeekdaySymbols
        let shift = cal.firstWeekday - 1
        return Array(symbols[shift...] + symbols[..<shift])
    }
}

struct EventRow: View {
    let event: CalendarEvent
    let now: Date

    var body: some View {
        HStack(spacing: 10) {
            Capsule()
                .fill(event.color)
                .frame(width: 4, height: 28)
            VStack(alignment: .leading, spacing: 1) {
                Text(event.title)
                    .font(Theme.rounded(13, .semibold))
                    .lineLimit(1)
                Text(event.timeDescription(relativeTo: now))
                    .font(Theme.rounded(11, .medium))
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            Spacer(minLength: 0)
        }
    }
}
