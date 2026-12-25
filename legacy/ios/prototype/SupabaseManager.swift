import Foundation
import Combine
import SwiftUI

class SupabaseManager: ObservableObject {
    static let shared = SupabaseManager()
    
    // Replace with your actual project info
    let projectId = "noewygbkzyzopxpbvdph"
    let publicAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vZXd5Z2Jrenl6b3B4cGJ2ZHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYyNzgzMTUsImV4cCI6MjA4MTg1NDMxNX0.DXp2eZi9gAtrCFHB0ZuJdbdYACyq1W5mdDiw6s1w-yM"
    let functionId = "make-server-9f8cc048"
    
    @Published var sessionToken: String?
    @Published var isAuthenticated = false
    
    private var baseUrl: String {
        "https://\(projectId).supabase.co/functions/v1/\(functionId)"
    }
    
    func fetchProfile() async throws -> UserProfile? {
        guard let token = sessionToken else { return nil }
        
        var request = URLRequest(url: URL(string: "\(baseUrl)/profile")!)
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        
        let (data, response) = try await URLSession.shared.data(for: request)
        guard (response as? HTTPURLResponse)?.statusCode == 200 else { return nil }
        
        let result = try JSONDecoder().decode([String: UserProfile?].self, from: data)
        return result["profile"] ?? nil
    }
    
    func fetchEntries() async throws -> [WaterEntry] {
        guard let token = sessionToken else { return [] }
        
        var request = URLRequest(url: URL(string: "\(baseUrl)/water-entries")!)
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        
        let (data, _) = try await URLSession.shared.data(for: request)
        let result = try JSONDecoder().decode([String: [WaterEntry]].self, from: data)
        return result["entries"] ?? []
    }
    
    func addEntry(amount: Double) async throws {
        guard let token = sessionToken else { return }
        
        var request = URLRequest(url: URL(string: "\(baseUrl)/water-entries")!)
        request.httpMethod = "POST"
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let body = ["amount": amount]
        request.httpBody = try JSONSerialization.data(withJSONObject: body)
        
        _ = try await URLSession.shared.data(for: request)
    }
    
    func updateProfile(profile: [String: Any]) async throws {
        guard let token = sessionToken else { return }
        
        var request = URLRequest(url: URL(string: "\(baseUrl)/profile")!)
        request.httpMethod = "PUT"
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        request.httpBody = try JSONSerialization.data(withJSONObject: profile)
        
        _ = try await URLSession.shared.data(for: request)
    }

    func deleteAccount() async throws {
        guard let token = sessionToken else { return }
        
        var request = URLRequest(url: URL(string: "\(baseUrl)/delete-account")!)
        request.httpMethod = "DELETE"
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        
        let (data, response) = try await URLSession.shared.data(for: request)
        
        guard let httpResponse = response as? HTTPURLResponse, (200...299).contains(httpResponse.statusCode) else {
            let errorMsg = String(data: data, encoding: .utf8) ?? "Unknown error"
            throw NSError(domain: "SupabaseManager", code: 1, userInfo: [NSLocalizedDescriptionKey: errorMsg])
        }
        
        // Success: clear local state
        DispatchQueue.main.async {
            self.sessionToken = nil
            self.isAuthenticated = false
        }
    }

    func changePassword(newPassword: String) async throws {
        // In a real app, you would use the Supabase SDK's updateUser method.
        // For this architecture, we'll assume the frontend handles password resets 
        // via the Supabase Client if available, or we could add a server route.
        // Let's assume we use a direct Supabase call or simulated success for now.
        try await Task.sleep(nanoseconds: 1_000_000_000)
    }
}
