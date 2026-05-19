using System.Text;
using System.Text.Json;
using AstroChat.API.Services;
using AstroChat.API.Hubs;
using AstroChat.Application.Interfaces;
using AstroChat.Application.Services;
using AstroChat.Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);                             //object class and method dono hai, builder ke through hum services add karenge and app banayenge
 
builder.Services.AddHttpContextAccessor();                                      //ye service hume HTTP context access karne deta hai, jaise user info lena, request details, etc. Ye mainly humare services ke liye useful hoga jab hume current user ke context me kaam karna ho.
// ============================================================
// 1. DATABASE
// ============================================================
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(                                                                    //to use postgresql database
        builder.Configuration.GetConnectionString("DefaultConnection"),
        b => b.MigrationsAssembly("AstroChat.Infrastructure")                                    //Infrastructure layer handles database logic.
    ));

// ============================================================
// 2. JWT AUTHENTICATION
// ============================================================
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey   = jwtSettings["SecretKey"]!;

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer           = true,
            ValidateAudience         = true,
            ValidateLifetime         = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer              = jwtSettings["Issuer"],
            ValidAudience            = jwtSettings["Audience"],
            IssuerSigningKey         = new SymmetricSecurityKey(
                                           Encoding.UTF8.GetBytes(secretKey)),
            ClockSkew = TimeSpan.Zero
        };

        // IMPORTANT: Allow SignalR to read JWT from query string
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path        = context.HttpContext.Request.Path;

                if (!string.IsNullOrEmpty(accessToken)
                    && path.StartsWithSegments("/hubs/chat"))
                {
                    context.Token = accessToken;
                }   
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// ============================================================
// 3. SIGNALR
// ============================================================
builder.Services.AddSignalR(options =>
{
    options.EnableDetailedErrors = builder.Environment.IsDevelopment();
    options.MaximumReceiveMessageSize = 32 * 1024; // 32KB
})
.AddJsonProtocol(options =>
{
    options.PayloadSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    options.PayloadSerializerOptions.DictionaryKeyPolicy = JsonNamingPolicy.CamelCase;
});

// ============================================================
// 4. CORS — Allow your frontend URL
// ============================================================
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:3000",
                "http://localhost:5173",
                "http://localhost:8080",
                "http://localhost:8081",
                "https://your-production-domain.com"
            )
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();   // Required for SignalR
    });
});

// ============================================================
// 5. DEPENDENCY INJECTION
// ============================================================
//dependency injection is used to create a object of a class and inject it into another class where it is needed, instead of creating an object of that class in the class where it is needed. This helps in loose coupling and makes the code more testable and maintainable.
builder.Services.AddScoped<IAuthService,       AuthService>();         //it is user for authentication and authorization, like login, register, token generation, etc.
builder.Services.AddScoped<IAstrologerService, AstrologerService>();  //it is written here because it is used in astrologer controller, and it is responsible for handlling all the business logic related to astrologers, like fetching astrologer list, updating status, etc.
builder.Services.AddScoped<IChatService,       ChatService>();         //it is written here because it is used for  chat
builder.Services.AddScoped<IAIService,         AIService>();
builder.Services.AddScoped<IHandoverService, HandoverService>();

builder.Services.AddHttpClient<
    IAISummaryService,
    AISummaryService>();

// ============================================================
// 6. SWAGGER
// ============================================================
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.DictionaryKeyPolicy = JsonNamingPolicy.CamelCase;
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title   = "AstroChat API",
        Version = "v1"
    });
    // Add JWT to Swagger
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type         = SecuritySchemeType.Http,
        Scheme       = "bearer",
        BearerFormat = "JWT",
        In           = ParameterLocation.Header,
        Description  = "Enter your JWT token"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id   = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// ============================================================
// BUILD
// ============================================================
var app = builder.Build();

// ============================================================
// 7. MIDDLEWARE PIPELINE
// ============================================================
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("FrontendPolicy");       // Must be before Auth
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<ChatHub>("/hubs/chat");   // SignalR endpoint

// Auto-migrate database on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
}

app.Run();