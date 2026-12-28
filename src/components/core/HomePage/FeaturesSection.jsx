import React from "react"
import { FaChartLine, FaCreditCard, FaPlayCircle } from "react-icons/fa"

import CTAButton from "./Button"
import HighlightText from "./HighlightText"

const features = [
  {
    Icon: FaPlayCircle,
    title: "Video lectures",
    text: "Courses are split into sections and lectures you can watch any time.",
  },
  {
    Icon: FaChartLine,
    title: "Progress tracking",
    text: "Mark a lecture as done and see how much of the course is left.",
  },
  {
    Icon: FaCreditCard,
    title: "Simple checkout",
    text: "Add courses to your cart and pay for them together with Razorpay.",
  },
]

const FeaturesSection = () => {
  return (
    <div className="my-10 w-full">
      <h2 className="text-center text-4xl font-semibold">
        Everything for your course
        <HighlightText text={"in one place"} />
      </h2>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {features.map(({ Icon, title, text }) => (
          <div
            key={title}
            className="flex flex-col gap-3 rounded-2xl border border-richblack-700 bg-white p-8 shadow-card"
          >
            <Icon className="text-3xl text-blue-400" />
            <h3 className="text-xl font-semibold text-richblack-5">{title}</h3>
            <p className="leading-7 text-richblack-300">{text}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mb-10 mt-10 w-fit">
        <CTAButton active={true} linkto={"/signup"}>
          Get Started
        </CTAButton>
      </div>
    </div>
  )
}

export default FeaturesSection
