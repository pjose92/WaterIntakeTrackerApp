import Foundation

struct UserProfile: Codable {
    let gender: String
    let reminderInterval: Int
    let unit: String
    let phoneNumber: String?
    let customGoal: Double?
    let darkMode: Bool?
    let presets: [Double]?
    let createdAt: Double
    
    enum CodingKeys: String, CodingKey {
        case gender, reminderInterval, unit, phoneNumber, customGoal, darkMode, presets, createdAt
    }
}

struct WaterEntry: Codable, Identifiable, Equatable {
    var id: Double { timestamp }
    let timestamp: Double
    let amount: Double
}

enum WaterUnit: String, Codable, CaseIterable {
    case oz = "oz"
    case cups = "cups"
    case liters = "liters"
    
    var label: String {
        switch self {
        case .oz: return "oz"
        case .cups: return "cups"
        case .liters: return "L"
        }
    }
}

struct HydrationStats {
    let current: Double
    let goal: Double
    let percentage: Double
    
    var progress: Double {
        min(percentage / 100.0, 1.0)
    }
}
