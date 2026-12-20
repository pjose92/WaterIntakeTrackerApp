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
    @State private var errorMessage: String? = nil
    @State private var showPassword = false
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
                if let error = errorMessage {
                    Text(error)
                        .font(.caption)
                        .foregroundColor(.red)
                        .padding(.vertical, 4)
                }

                TextField("Email", text: $email)
                    .textFieldStyle(.roundedBorder)
                    .autocapitalization(.none)
                    .keyboardType(.emailAddress)
                
                VStack(alignment: .trailing, spacing: 4) {
                    HStack {
                        if showPassword {
                            TextField("Password", text: $password)
                        } else {
                            SecureField("Password", text: $password)
                        }
                        
                        Button(action: { showPassword.toggle() }) {
                            Image(systemName: showPassword ? "eye.slash" : "eye")
                                .foregroundColor(.gray)
                        }
                    }
                    .padding(8)
                    .background(RoundedRectangle(cornerRadius: 5).stroke(Color.gray.opacity(0.2)))
                    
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
                errorMessage = "Reset link sent to your email!"
            }
        } message: {
            Text("Enter your email address and we'll send you a link to reset your password.")
        }
    }
    
    func signIn() {
        errorMessage = nil
        isLoading = true
        
        // Validation
        if email.isEmpty || !email.contains("@") {
            errorMessage = "Please enter a valid email."
            isLoading = false
            return
        }
        
        if password.count < 6 {
            errorMessage = "Password must be at least 6 characters."
            isLoading = false
            return
        }

        // Simulating error for "wrong password" demonstration
        // In reality, this would be a call to manager.signIn(email, password)
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            if email == "error@test.com" {
                errorMessage = "Incorrect email or password."
                password = "" // Security: clear password
                isLoading = false
            } else {
                manager.isAuthenticated = true
                manager.sessionToken = "mock-token"
                isLoading = false
            }
        }
    }
}
