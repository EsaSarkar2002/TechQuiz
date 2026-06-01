using System;
using System.Collections.Generic;

namespace TechQuiz.API.Models;

public partial class Question
{
    public int Id { get; set; }

    public string Text { get; set; } = null!;

    public bool IsMultipleAnswer { get; set; }

    public int QuizId { get; set; }

    public virtual ICollection<Option> Options { get; set; } = new List<Option>();

    public virtual Quiz? Quiz { get; set; } = null!;

    public bool IsActive { get; set; } = true;
}
