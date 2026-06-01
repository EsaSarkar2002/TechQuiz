using System;
using System.Collections.Generic;

namespace TechQuiz.API.Models;

public partial class Option
{
    public int Id { get; set; }

    public string Text { get; set; } = null!;

    public bool IsCorrect { get; set; }

    public int QuestionId { get; set; }

    public virtual Question? Question { get; set; } = null!;

    public bool IsActive { get; set; } = true;
}
