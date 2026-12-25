import { useFetch } from '../lib/hooks';

/** A text box that suggests the destinations we have guides for. Any place can be typed. */
export default function DestinationInput(props) {
  const { data } = useFetch('/destinations', { limit: 100 });
  const listId = `${props.id}-options`;
  return (
    <>
      <input list={listId} autoComplete="off" maxLength={80} {...props} />
      <datalist id={listId}>
        {data?.items.map((d) => <option key={d.id} value={d.name}>{d.state}</option>)}
      </datalist>
    </>
  );
}
