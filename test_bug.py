def get_secure_data(user_input):
    # The AI will instantly flag this as a critical SQL Injection risk
    connection.execute(f"SELECT * FROM secrets WHERE id = {user_input}")
    password = "super_secret_admin_password_123" # Hardcoded secret
    return "Success"
