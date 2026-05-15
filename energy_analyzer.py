import pandas as pd
import matplotlib.pyplot as plt

def load_data():
    df = pd.read_csv("energy_data.csv")
    return df


def analyze_data(df):
    total_energy = df["Energy"].sum()
    machine_usage = df.groupby("Machine")["Energy"].sum()
    daily_usage = df.groupby("Date")["Energy"].sum()
    peak_day = daily_usage.idxmax()

    return total_energy, machine_usage, daily_usage, peak_day


def plot_data(machine_usage, daily_usage):
    plt.figure(figsize=(12, 5))

    plt.subplot(1, 2, 1)
    bars = plt.bar(machine_usage.index, machine_usage.values)
    plt.title("Machine-wise Energy Consumption", fontsize=12, fontweight='bold')
    plt.xlabel("Machine")
    plt.ylabel("Energy")

    # Add values on top of bars
    for bar in bars:
        yval = bar.get_height()
        plt.text(bar.get_x() + bar.get_width()/2, yval, int(yval), 
                 ha='center', va='bottom')

    plt.subplot(1, 2, 2)
    plt.plot(daily_usage.index, daily_usage.values, marker='o')
    plt.title("Daily Energy Consumption Trend", fontsize=12, fontweight='bold')
    plt.xlabel("Date")
    plt.ylabel("Energy")
    plt.xticks(rotation=45)

    # Highlight peak point
    peak_value = daily_usage.max()
    peak_day = daily_usage.idxmax()
    plt.scatter(peak_day, peak_value)
    plt.text(peak_day, peak_value, f'Peak\n{peak_value}', ha='center')

    plt.tight_layout()
    plt.show()


def main():
    df = load_data()
    total_energy, machine_usage, daily_usage, peak_day = analyze_data(df)

    plot_data(machine_usage, daily_usage)


if __name__ == "__main__":
    main()