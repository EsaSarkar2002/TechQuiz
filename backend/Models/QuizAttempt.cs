namespace TechQuiz.API.Models
{
    public class QuizAttempt
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User? User { get; set; }
        public int QuizId { get; set; }
        public Quiz? Quiz { get; set; }
        public int Score { get; set; }
        public int TotalQuestions { get; set; }
        public DateTime CompletedAt { get; set; } = DateTime.UtcNow;
        
        public bool IsActive { get; set; } = true; // Soft Delete ready!

        public ICollection<UserAnswer> UserAnswers { get; set; } = new List<UserAnswer>();
    }
}