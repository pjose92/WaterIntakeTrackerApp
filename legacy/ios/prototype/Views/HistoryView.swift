import SwiftUI

struct HistoryView: View {
    let entries: [WaterEntry]
    let unitLabel: String
    let conversion: (Double) -> Double
    
    var groupedEntries: [Date: [WaterEntry]] {
        Dictionary(grouping: entries) { entry in
            Calendar.current.startOfDay(for: Date(timeIntervalSince1970: entry.timestamp / 1000))
        }
    }
    
    var sortedDates: [Date] {
        groupedEntries.keys.sorted(by: >)
    }
    
    var body: some View {
        List {
            ForEach(sortedDates, id: \.self) { date in
                Section(header: Text(date, style: .date)) {
                    ForEach(groupedEntries[date] ?? []) { entry in
                        HStack {
                            VStack(alignment: .leading) {
                                Text("\(String(format: "%.1f", conversion(entry.amount))) \(unitLabel)")
                                    .font(.headline)
                                Text(Date(timeIntervalSince1970: entry.timestamp / 1000), style: .time)
                                    .font(.caption)
                                    .foregroundColor(.secondary)
                            }
                            Spacer()
                            Image(systemName: "drop.fill")
                                .foregroundColor(.blue)
                        }
                    }
                }
            }
        }
        .navigationTitle("Hydration History")
    }
}
