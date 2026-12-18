import { Bar, BarChart, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@amit-kap/glaze/components/chart"

const visitors = [
  222, 97, 167, 242, 373, 301, 245, 409, 59, 261, 327, 292, 342, 137, 120, 138,
  446, 364, 243, 89, 137, 224, 138, 387,
].map((count, index) => ({ day: `Apr ${index + 1}`, visitors: count }))

export default function ChartCell() {
  return (
    <ChartContainer
      config={{ visitors: { label: "Visitors", color: "var(--chart-3)" } }}
      className="aspect-auto size-full"
    >
      <BarChart
        accessibilityLayer
        data={visitors}
        margin={{ top: 8, right: 16, bottom: 0, left: 16 }}
      >
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          ticks={["Apr 1", "Apr 7", "Apr 13", "Apr 19", "Apr 24"]}
          interval={0}
        />
        <YAxis hide domain={[0, "dataMax"]} />
        <ChartTooltip content={<ChartTooltipContent className="w-36" />} />
        <Bar
          dataKey="visitors"
          fill="var(--color-visitors)"
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  )
}
