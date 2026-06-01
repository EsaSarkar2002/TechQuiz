using System;
using System.Collections.Generic;

namespace TechQuiz.API.Models;

public partial class Level
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public virtual ICollection<Category> Categories { get; set; } = new List<Category>();

    public bool IsActive { get; set; } = true;
}
