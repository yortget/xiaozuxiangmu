import CountUp from '../reactbits/CountUp.jsx'

export default function CorpusCount({ value }) {
  return <><span aria-hidden="true"><CountUp to={value} duration={0.76} /></span><span className="sr-only">{value}</span></>
}
