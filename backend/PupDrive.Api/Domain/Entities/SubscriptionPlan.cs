namespace PupDrive.Domain.Entities;

public enum SubscriptionPlan
{
    Free,       // 5 GB    = 5_368_709_120 bytes
    Mini,       // 100 GB  = 107_374_182_400 bytes
    Standard,   // 250 GB  = 268_435_456_000 bytes
    Max         // 500 GB  = 536_870_912_000 bytes
}

public static class SubscriptionPlanExtensions
{
    public static long ToStorageBytes(this SubscriptionPlan plan) => plan switch
    {
        SubscriptionPlan.Free => 5_368_709_120,
        SubscriptionPlan.Mini => 107_374_182_400,
        SubscriptionPlan.Standard => 268_435_456_000,
        SubscriptionPlan.Max => 536_870_912_000,
        _ => 5_368_709_120
    };
}
