import SwiftUI

@main
struct HydroTrackerApp: App {
    @StateObject private var manager = SupabaseManager.shared
    
    var body: some Scene {
        WindowGroup {
            if manager.isAuthenticated {
                DashboardView()
            } else {
                LoginView()
            }
        }
    }
}

struct LoginView: View {
    @State private var email = ""
    @State private var password = ""
    @State private var isLoading = false
    @State private var showForgotAlert = false
    @StateObject private var manager = SupabaseManager.shared
    
    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "drop.fill")
                .font(.system(size: 80))
                .foregroundColor(.blue)
                .padding(.bottom, 20)
            
            Text("HydroTracker")
                .font(.system(size: 32, weight: .bold, design: .rounded))
            
            VStack(spacing: 15) {
                TextField("Email", text: $email)
                    .textFieldStyle(.roundedBorder)
                    .autocapitalization(.none)
                
                VStack(alignment: .trailing, spacing: 4) {
                    SecureField("Password", text: $password)
                        .textFieldStyle(.roundedBorder)
                    
                    Button("Forgot Password?") {
                        showForgotAlert = true
                    }
                    .font(.caption)
                    .foregroundColor(.blue)
                }
            }
            .padding(.horizontal)
            
            Button(action: signIn) {
                if isLoading {
                    ProgressView()
                } else {
                    Text("Sign In")
                        .font(.headline)
                        .foregroundColor(.white)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.blue)
                        .cornerRadius(10)
                }
            }
            .padding(.horizontal)
            .disabled(isLoading)
            
            Spacer()
        }
        .padding(.top, 60)
        .alert("Reset Password", isPresented: $showForgotAlert) {
            TextField("Email address", text: $email)
            Button("Cancel", role: .cancel) { }
            Button("Send Reset Link") {
                // Simulate sending reset link
                print("Sending reset link to \(email)")
            }
        } message: {
            Text("Enter your email address and we'll send you a link to reset your password.")
        }
    }
    
    func signIn() {
        isLoading = true
        // Logic to hit Supabase Auth would go here
        // For demonstration, we simulate success
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
            manager.isAuthenticated = true
            manager.sessionToken = "mock-token"
            isLoading = false
        }
    }
}
